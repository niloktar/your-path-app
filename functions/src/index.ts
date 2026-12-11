import { onCall, HttpsError } from "firebase-functions/v2/https";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

const POINT_CONVERSION_RATE = 1.25;
const REFERRAL_REWARD_INVITER = 190;
const REFERRAL_REWARD_INVITEE = 125;

export const redeemTicketWithPoints = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Bu işlem için giriş yapmalısınız.");
  }

  const uid = request.auth.uid;
  const { eventId } = request.data as { eventId?: string };

  if (!eventId) {
    throw new HttpsError("invalid-argument", "Etkinlik ID bilgisi eksik.");
  }

  const userRef = db.collection("users").doc(uid);
  const eventRef = db.collection("events").doc(eventId);
  const ticketRef = db.collection("tickets").doc();

  return await db.runTransaction(async (transaction) => {
    const [userSnap, eventSnap] = await Promise.all([
      transaction.get(userRef),
      transaction.get(eventRef),
    ]);

    if (!userSnap.exists) {
      throw new HttpsError("not-found", "Kullanıcı profili bulunamadı.");
    }
    if (!eventSnap.exists) {
      throw new HttpsError("not-found", "Etkinlik bulunamadı.");
    }

    const userData = userSnap.data()!;
    const eventData = eventSnap.data()!;

    if (eventData.status !== "UPCOMING") {
      throw new HttpsError("failed-precondition", "Bu etkinlik artık kayda açık değil.");
    }
    if ((eventData.registeredCount ?? 0) >= eventData.capacity) {
      throw new HttpsError("resource-exhausted", "Etkinlik kontenjanı dolmuştur.");
    }

    const requiredPoints =
      eventData.pricePoints ?? Math.round(eventData.priceTRY * POINT_CONVERSION_RATE);
    const currentBalance = userData.pointsBalance ?? 0;

    if (currentBalance < requiredPoints) {
      const missing = requiredPoints - currentBalance;
      throw new HttpsError(
        "failed-precondition",
        `Yetersiz puan bakiyesi. Eksik tutar: ${missing} Puan.`
      );
    }

    const newBalance = currentBalance - requiredPoints;
    const qrCodeValue = `YP-${eventId}-${uid.slice(0, 6)}-${ticketRef.id.slice(0, 6)}`.toUpperCase();

    transaction.update(userRef, {
      pointsBalance: newBalance,
    });

    transaction.update(eventRef, {
      registeredCount: admin.firestore.FieldValue.increment(1),
    });

    transaction.set(ticketRef, {
      ticketId: ticketRef.id,
      userId: uid,
      eventId: eventId,
      eventTitle: eventData.title,
      eventDate: eventData.date,
      venueName: eventData.location?.venueName ?? "",
      paymentMethod: "POINTS",
      amountPaid: requiredPoints,
      qrCodeValue: qrCodeValue,
      status: "ACTIVE",
      purchasedAt: admin.firestore.FieldValue.serverTimestamp(),
      checkedInAt: null,
    });

    const historyRef = userRef.collection("pointHistory").doc();
    transaction.set(historyRef, {
      type: "SPEND",
      source: "TICKET_PURCHASE",
      amount: requiredPoints,
      description: `${eventData.title} bileti (Puan ile)`,
      relatedId: eventId,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return {
      success: true,
      ticketId: ticketRef.id,
      qrCodeValue,
      remainingPoints: newBalance,
    };
  });
});

export const confirmEventCheckIn = onCall(async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Yetkisiz işlem.");
  }

  const { qrCodeValue } = request.data as { qrCodeValue?: string };
  if (!qrCodeValue) {
    throw new HttpsError("invalid-argument", "QR kod değeri okunamadı.");
  }

  const ticketQuery = await db
    .collection("tickets")
    .where("qrCodeValue", "==", qrCodeValue)
    .limit(1)
    .get();

  if (ticketQuery.empty) {
    throw new HttpsError("not-found", "Geçersiz QR kod: Bilet bulunamadı.");
  }

  const ticketDoc = ticketQuery.docs[0];
  const ticketData = ticketDoc.data();

  if (ticketData.status === "CHECKED_IN") {
    throw new HttpsError("already-exists", "Bu bilet daha önce okutulmuş.");
  }
  if (ticketData.status !== "ACTIVE") {
    throw new HttpsError("failed-precondition", "Bilet aktif durumda değil.");
  }

  const userId = ticketData.userId;
  const eventId = ticketData.eventId;

  const userRef = db.collection("users").doc(userId);
  const eventRef = db.collection("events").doc(eventId);
  const secretRef = eventRef.collection("privateDetails").doc("secrets");
  const badgeRef = userRef.collection("earnedBadges").doc(eventId);

  return await db.runTransaction(async (transaction) => {
    const [userSnap, eventSnap, secretSnap, existingBadgeSnap] = await Promise.all([
      transaction.get(userRef),
      transaction.get(eventRef),
      transaction.get(secretRef),
      transaction.get(badgeRef),
    ]);

    if (!userSnap.exists || !eventSnap.exists) {
      throw new HttpsError("not-found", "Kullanıcı veya etkinlik kaydı eksik.");
    }

    const userData = userSnap.data()!;
    const eventData = eventSnap.data()!;
    const secretData = secretSnap.exists ? secretSnap.data()! : {};

    const newCompletedCount = (userData.completedEventCount ?? 0) + 1;
    const newSpiralLevel = Math.min(4, Math.floor((newCompletedCount - 1) / 3) + 1);

    const levelMultipliers: Record<number, number> = {
      1: 1.0,
      2: 1.2,
      3: 1.3,
      4: 1.5,
    };
    const spiralMultiplier = levelMultipliers[newSpiralLevel] ?? 1.0;

    let earnedPoints = 0;
    if (ticketData.paymentMethod === "TRY") {
      const basePoints =
        eventData.rewardPoints ?? Math.round(eventData.priceTRY * 0.15 * POINT_CONVERSION_RATE);
      earnedPoints = Math.round(basePoints * spiralMultiplier);
    }

    transaction.update(ticketDoc.ref, {
      status: "CHECKED_IN",
      checkedInAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    if (!existingBadgeSnap.exists) {
      transaction.set(badgeRef, {
        badgeId: eventData.badgeTemplateId ?? `badge_${eventId}`,
        eventId: eventId,
        title: eventData.title,
        spiralStep: newCompletedCount,
        iconUrl: eventData.badgeIconUrl ?? eventData.coverImageUrl,
        googlePhotosAlbumUrl: secretData.googlePhotosAlbumUrl ?? null,
        unlockedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    const userUpdates: Record<string, unknown> = {
      completedEventCount: newCompletedCount,
      spiralLevel: newSpiralLevel,
    };

    if (earnedPoints > 0) {
      userUpdates.pointsBalance = admin.firestore.FieldValue.increment(earnedPoints);
      const historyRef = userRef.collection("pointHistory").doc();
      transaction.set(historyRef, {
        type: "EARN",
        source: "EVENT_ATTENDANCE",
        amount: earnedPoints,
        description: `${eventData.title} katılım puanı (${spiralMultiplier}x Spiral)`,
        relatedId: eventId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    }

    if (
      ticketData.paymentMethod === "TRY" &&
      userData.referredBy &&
      userData.referralRewardClaimed === false
    ) {
      const inviterRef = db.collection("users").doc(userData.referredBy);
      const inviterSnap = await transaction.get(inviterRef);

      if (inviterSnap.exists) {
        transaction.update(inviterRef, {
          pointsBalance: admin.firestore.FieldValue.increment(REFERRAL_REWARD_INVITER),
        });
        const inviterHistoryRef = inviterRef.collection("pointHistory").doc();
        transaction.set(inviterHistoryRef, {
          type: "EARN",
          source: "REFERRAL",
          amount: REFERRAL_REWARD_INVITER,
          description: `${userData.firstName ?? "Arkadaşın"} ilk etkinliğine katıldı!`,
          relatedId: userId,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });

        userUpdates.pointsBalance = admin.firestore.FieldValue.increment(
          earnedPoints + REFERRAL_REWARD_INVITEE
        );
        userUpdates.referralRewardClaimed = true;

        const inviteeHistoryRef = userRef.collection("pointHistory").doc();
        transaction.set(inviteeHistoryRef, {
          type: "EARN",
          source: "REFERRAL",
          amount: REFERRAL_REWARD_INVITEE,
          description: "Arkadaş daveti ilk etkinlik bonusu",
          relatedId: userData.referredBy,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      }
    }

    transaction.update(userRef, userUpdates);

    return {
      success: true,
      attendeeName: userData.firstName,
      spiralStep: newCompletedCount,
      spiralLevel: newSpiralLevel,
      earnedPoints,
      albumUnlocked: Boolean(secretData.googlePhotosAlbumUrl),
    };
  });
});
