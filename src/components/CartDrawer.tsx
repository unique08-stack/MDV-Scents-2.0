import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { FLAT_SHIPPING_FEE, FREE_SHIPPING_THRESHOLD } from '../data/catalog';
import { CartItem, OrderRecord } from '../types/store';
import { ResilientImage } from './ResilientImage';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  defaultName?: string;
  defaultEmail?: string;
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantLabel: string, delta: number) => void;
  onRemoveItem: (productId: string, variantLabel: string) => void;
  onOrderConfirmed: (order: OrderRecord) => void;
}

type DrawerStep = 'bag' | 'checkout' | 'confirmed';

export function CartDrawer({
  open,
  items,
  defaultName = '',
  defaultEmail = '',
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onOrderConfirmed,
}: CartDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open && step === 'confirmed') {
      setStep('bag');
    }
  }, [open, step]);

  useEffect(() => {
    if (defaultName && !customerName) {
      setCustomerName(defaultName);
    }
    if (defaultEmail && !email) {
      setEmail(defaultEmail);
    }
  }, [defaultName, defaultEmail]);

  if (!open) return null;

  const subtotal = items.reduce((acc, item) => acc + item.unitPrice * item.quantity, 0);
  const qualifiesFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
  const shipping = qualifiesFreeShipping ? 0 : FLAT_SHIPPING_FEE;
  const total = subtotal + shipping;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim() || !city.trim()) {
      setFormError('Please fill in your name, phone number, street address, and city.');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setFormError('Please enter a valid email address for your receipt.');
      return;
    }

    setFormError('');
    const orderNumber = `MDV-${Math.floor(1000 + Math.random() * 8999)}`;
    const record: OrderRecord = {
      orderNumber,
      date: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city: city.trim(),
      postalCode: postalCode.trim(),
      paymentMethod,
      items: [...items],
      subtotal,
      shipping,
      total,
    };

    setConfirmedOrder(record);
    setStep('confirmed');
    onOrderConfirmed(record);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141210]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] h-full bg-[#F1ECE4] text-[#171412] flex flex-col animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#171412]/12 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Back to shopping bag"
                className="text-[#5A5248] hover:text-[#171412] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 stroke-[1.6]" />
              </button>
            )}
            <h2 className="font-serif text-[26px] font-normal text-[#171412]">
              {step === 'bag'
                ? 'Your Bag'
                : step === 'checkout'
                  ? 'Delivery Details'
                  : 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close bag"
            className="w-9 h-9 flex items-center justify-center text-[#5A5248] hover:text-[#171412] cursor-pointer"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {/* Content */}
        {step === 'bag' && (
          <>
            {items.length > 0 && (
              <div className="px-6 py-3.5 bg-[#E6DFD4] text-[12px] text-[#3F3932]">
                {qualifiesFreeShipping ? (
                  <p>Complimentary shipping unlocked on this order.</p>
                ) : (
                  <p className="tabular-nums">
                    Add <strong>${remainingForFreeShipping}</strong> more for complimentary
                    shipping.
                  </p>
                )}
                <div className="w-full h-[2px] bg-[#171412]/12 mt-2 overflow-hidden">
                  <div
                    className="h-full bg-[#171412] transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-6 py-6">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-16">
                  <ShoppingBag className="w-9 h-9 text-[#5A5248]/50 stroke-[1.2] mb-4" />
                  <p className="font-serif text-[24px] text-[#171412] mb-2">
                    Your bag is empty
                  </p>
                  <p className="text-[14px] text-[#5A5248] max-w-[260px] mb-7">
                    Explore our small-batch extraits and hand-lasted calfskin footwear.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-7 py-3 bg-[#171412] text-[#F4EFE7] text-[12px] tracking-[0.14em] uppercase hover:bg-[#2F2821] transition-colors cursor-pointer"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                <ul className="divide-y divide-[#171412]/10">
                  {items.map((item) => (
                    <li
                      key={`${item.productId}-${item.variantLabel}`}
                      className="py-5 first:pt-0 flex gap-4"
                    >
                      <div className="w-20 h-24 bg-[#E6DFD4] overflow-hidden shrink-0">
                        <ResilientImage
                          src={item.image}
                          alt={item.name}
                          category={item.category}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-serif text-[19px] leading-[1.2] text-[#171412] truncate">
                              {item.name}
                            </h3>
                            <button
                              type="button"
                              onClick={() =>
                                onRemoveItem(item.productId, item.variantLabel)
                              }
                              aria-label={`Remove ${item.name}`}
                              className="text-[#5A5248] hover:text-[#171412] cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" />
                            </button>
                          </div>
                          <p className="text-[12px] text-[#5A5248] mt-0.5">
                            {item.subtitle} · {item.variantLabel}
                          </p>
                        </div>

                        <div className="flex items-center justify-between mt-3">
                          <div className="inline-flex items-center border border-[#171412]/20">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.productId, item.variantLabel, -1)
                              }
                              aria-label="Decrease quantity"
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#171412]/8 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="w-8 text-center text-[13px] tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.productId, item.variantLabel, 1)
                              }
                              aria-label="Increase quantity"
                              className="w-8 h-8 flex items-center justify-center hover:bg-[#171412]/8 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                          <span className="text-[14px] font-medium tabular-nums">
                            ${item.unitPrice * item.quantity}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="p-6 border-t border-[#171412]/12 bg-[#FAF7F2] space-y-3">
                <div className="flex justify-between text-[13px] text-[#5A5248]">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-[#171412]">${subtotal}</span>
                </div>
                <div className="flex justify-between text-[13px] text-[#5A5248]">
                  <span>Shipping</span>
                  <span className="tabular-nums text-[#171412]">
                    {shipping === 0 ? 'Complimentary' : `$${shipping}`}
                  </span>
                </div>
                <div className="flex justify-between text-[16px] font-medium pt-3 border-t border-[#171412]/10">
                  <span>Total</span>
                  <span className="tabular-nums">${total}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setStep('checkout')}
                  className="w-full h-12 mt-2 bg-[#171412] text-[#F4EFE7] text-[12px] tracking-[0.14em] uppercase hover:bg-[#2F2821] transition-colors cursor-pointer"
                >
                  Proceed to Checkout
                </button>
              </div>
            )}
          </>
        )}

        {step === 'checkout' && (
          <form onSubmit={handleCheckoutSubmit} className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
              <div>
                <label className="block text-[11px] tracking-[0.12em] uppercase text-[#5A5248] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Adaeze Okafor"
                  className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#171412]/18 text-[14px] focus:outline-none focus:border-[#171412]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] tracking-[0.12em] uppercase text-[#5A5248] mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#171412]/18 text-[14px] focus:outline-none focus:border-[#171412]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.12em] uppercase text-[#5A5248] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#171412]/18 text-[14px] focus:outline-none focus:border-[#171412]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[11px] tracking-[0.12em] uppercase text-[#5A5248] mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="14 Adeola Odeku Street"
                  className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#171412]/18 text-[14px] focus:outline-none focus:border-[#171412]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] tracking-[0.12em] uppercase text-[#5A5248] mb-1.5">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Lagos"
                    className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#171412]/18 text-[14px] focus:outline-none focus:border-[#171412]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] tracking-[0.12em] uppercase text-[#5A5248] mb-1.5">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="101241"
                    className="w-full h-11 px-3.5 bg-[#FAF7F2] border border-[#171412]/18 text-[14px] focus:outline-none focus:border-[#171412]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <p className="text-[11px] tracking-[0.12em] uppercase text-[#5A5248] mb-2.5">
                  Payment Method
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('card')}
                    className={`h-11 border text-[12px] tracking-[0.06em] transition-colors cursor-pointer ${
                      paymentMethod === 'card'
                        ? 'bg-[#171412] text-[#F4EFE7] border-[#171412]'
                        : 'bg-[#FAF7F2] text-[#171412] border-[#171412]/18'
                    }`}
                  >
                    Card / Transfer
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`h-11 border text-[12px] tracking-[0.06em] transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'bg-[#171412] text-[#F4EFE7] border-[#171412]'
                        : 'bg-[#FAF7F2] text-[#171412] border-[#171412]/18'
                    }`}
                  >
                    Pay on Delivery
                  </button>
                </div>
              </div>

              {formError && (
                <p className="text-[13px] text-[#8E3B2E]" role="alert">
                  {formError}
                </p>
              )}
            </div>

            <div className="p-6 border-t border-[#171412]/12 bg-[#FAF7F2] space-y-3">
              <div className="flex justify-between text-[15px] font-medium">
                <span>Order Total</span>
                <span className="tabular-nums">${total}</span>
              </div>
              <button
                type="submit"
                className="w-full h-12 bg-[#171412] text-[#F4EFE7] text-[12px] tracking-[0.14em] uppercase hover:bg-[#2F2821] transition-colors cursor-pointer"
              >
                Place Order · ${total}
              </button>
            </div>
          </form>
        )}

        {step === 'confirmed' && confirmedOrder && (
          <div className="flex-1 overflow-y-auto px-6 py-10 flex flex-col justify-between">
            <div>
              <CheckCircle2 className="w-10 h-10 text-[#7A5D3A] stroke-[1.4] mb-4" />
              <p className="text-[12px] tracking-[0.14em] uppercase text-[#5A5248] mb-2">
                {confirmedOrder.date}
              </p>
              <h3 className="font-serif text-[30px] leading-[1.15] text-[#171412] mb-3">
                Order #{confirmedOrder.orderNumber} Confirmed — Preparing Shipment
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#5A5248] mb-7">
                Thank you, {confirmedOrder.customerName}. A summary has been prepared for{' '}
                {confirmedOrder.email}. Delivery to {confirmedOrder.address},{' '}
                {confirmedOrder.city}.
              </p>

              <div className="border-t border-[#171412]/12 pt-5 space-y-2.5 text-[13px]">
                {confirmedOrder.items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variantLabel}`}
                    className="flex justify-between gap-4"
                  >
                    <span>
                      {item.quantity} × {item.name} ({item.variantLabel})
                    </span>
                    <span className="tabular-nums">
                      ${item.unitPrice * item.quantity}
                    </span>
                  </div>
                ))}
                <div className="flex justify-between font-medium text-[15px] pt-3 border-t border-[#171412]/12">
                  <span>
                    Total ({confirmedOrder.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Paid'})
                  </span>
                  <span className="tabular-nums">${confirmedOrder.total}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-12 mt-8 bg-[#171412] text-[#F4EFE7] text-[12px] tracking-[0.14em] uppercase hover:bg-[#2F2821] transition-colors cursor-pointer"
            >
              Return to Storefront
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
