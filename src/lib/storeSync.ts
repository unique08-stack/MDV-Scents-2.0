import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CartItem, OrderRecord } from '../types/store';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface CloudOrderSummary {
  id: string;
  orderNumber: string;
  date: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: 'card' | 'cod';
  status: 'confirmed';
  itemCount: number;
  itemsSummary: string;
  subtotal: number;
  shipping: number;
  total: number;
}

export function sanitizeItemKey(productId: string, variantLabel: string): string {
  const cleanProduct = productId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 60);
  const cleanVariant = variantLabel.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 40);
  return `${cleanProduct}__${cleanVariant}`;
}

function clampString(val: string, max: number): string {
  return val.trim().slice(0, max);
}

export async function ensureUserProfile(user: User): Promise<void> {
  if (!user.emailVerified || !user.email) return;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = clampString(user.displayName || user.email.split('@')[0] || 'Customer', 120);
  const email = clampString(user.email, 254);
  const photoURL = clampString(user.photoURL || '', 512);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: user.uid,
        displayName,
        email,
        photoURL,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const data = snap.data();
      if (
        data.displayName !== displayName ||
        data.email !== email ||
        data.photoURL !== photoURL
      ) {
        await updateDoc(ref, {
          displayName,
          email,
          photoURL,
          updatedAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserBag(uid: string): Promise<CartItem[]> {
  const path = `users/${uid}/bag`;
  try {
    const q = query(
      collection(db, 'users', uid, 'bag'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        productId: String(data.productId),
        variantLabel: String(data.variantLabel),
        unitPrice: Number(data.unitPrice),
        quantity: Number(data.quantity),
        name: String(data.name),
        subtitle: String(data.subtitle),
        category: data.category === 'footwear' ? 'footwear' : 'fragrance',
        image: String(data.image),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertBagItem(uid: string, item: CartItem): Promise<void> {
  const itemKey = sanitizeItemKey(item.productId, item.variantLabel);
  const path = `users/${uid}/bag/${itemKey}`;
  const ref = doc(db, 'users', uid, 'bag', itemKey);
  const safeQuantity = Math.max(1, Math.min(99, Math.round(item.quantity)));
  const safePrice = Math.max(0, Math.min(100000, Number(item.unitPrice)));

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerId: uid,
        productId: item.productId,
        variantLabel: clampString(item.variantLabel, 64),
        unitPrice: safePrice,
        quantity: safeQuantity,
        name: clampString(item.name, 120),
        subtitle: clampString(item.subtitle, 120),
        category: item.category,
        image: clampString(item.image, 512),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        quantity: safeQuantity,
        unitPrice: safePrice,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteBagItem(
  uid: string,
  productId: string,
  variantLabel: string
): Promise<void> {
  const itemKey = sanitizeItemKey(productId, variantLabel);
  const path = `users/${uid}/bag/${itemKey}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bag', itemKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearUserBag(uid: string, items: CartItem[]): Promise<void> {
  if (items.length === 0) return;
  const path = `users/${uid}/bag`;
  try {
    const batch = writeBatch(db);
    for (const item of items) {
      const itemKey = sanitizeItemKey(item.productId, item.variantLabel);
      batch.delete(doc(db, 'users', uid, 'bag', itemKey));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserWishlist(uid: string): Promise<string[]> {
  const path = `users/${uid}/wishlist`;
  try {
    const q = query(
      collection(db, 'users', uid, 'wishlist'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => String(d.data().productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function addWishlistItem(uid: string, productId: string): Promise<void> {
  const safeId = productId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `users/${uid}/wishlist/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'wishlist', safeId), {
      ownerId: uid,
      productId: safeId,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeWishlistItem(uid: string, productId: string): Promise<void> {
  const safeId = productId.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
  const path = `users/${uid}/wishlist/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'wishlist', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchUserOrders(uid: string): Promise<CloudOrderSummary[]> {
  const path = `users/${uid}/orders`;
  try {
    const q = query(
      collection(db, 'users', uid, 'orders'),
      where('ownerId', '==', uid),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          orderNumber: String(data.orderNumber),
          date: String(data.date),
          customerName: String(data.customerName),
          email: String(data.email),
          phone: String(data.phone),
          address: String(data.address),
          city: String(data.city),
          postalCode: String(data.postalCode || ''),
          paymentMethod: data.paymentMethod === 'cod' ? ('cod' as const) : ('card' as const),
          status: 'confirmed' as const,
          itemCount: Number(data.itemCount),
          itemsSummary: String(data.itemsSummary),
          subtotal: Number(data.subtotal),
          shipping: Number(data.shipping),
          total: Number(data.total),
          _createdMs:
            data.createdAt && typeof data.createdAt.toMillis === 'function'
              ? data.createdAt.toMillis()
              : 0,
        };
      })
      .sort((a, b) => b._createdMs - a._createdMs)
      .map(({ _createdMs: _unused, ...rest }) => rest);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserOrder(uid: string, order: OrderRecord): Promise<void> {
  const safeOrderId = order.orderNumber.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 64);
  const path = `users/${uid}/orders/${safeOrderId}`;
  const itemCount = Math.max(
    1,
    Math.min(
      200,
      order.items.reduce((sum, item) => sum + item.quantity, 0)
    )
  );
  const itemsSummary = clampString(
    order.items
      .map((i) => `${i.quantity}x ${i.name} (${i.variantLabel}) — $${i.unitPrice * i.quantity}`)
      .join(', '),
    1500
  );
  const subtotal = Math.max(0, Math.min(500000, Number(order.subtotal)));
  const shipping = Math.max(0, Math.min(1000, Number(order.shipping)));
  const total = subtotal + shipping;

  try {
    await setDoc(doc(db, 'users', uid, 'orders', safeOrderId), {
      ownerId: uid,
      orderNumber: clampString(order.orderNumber, 32),
      date: clampString(order.date, 64),
      customerName: clampString(order.customerName, 120),
      email: clampString(order.email, 254),
      phone: clampString(order.phone, 40),
      address: clampString(order.address, 240),
      city: clampString(order.city, 100),
      postalCode: clampString(order.postalCode || '', 32),
      paymentMethod: order.paymentMethod,
      status: 'confirmed',
      itemCount,
      itemsSummary,
      subtotal,
      shipping,
      total,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
