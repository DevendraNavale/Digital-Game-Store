import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Badge } from './ui/badge';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { useStore } from '../lib/store';
import { ArrowLeft, Trash2, CreditCard, Smartphone, Building, Wallet, Check } from 'lucide-react';
import { toast } from 'sonner@2.0.3';
import { Logo } from './Logo';

interface CartCheckoutProps {
  onBack: () => void;
}

export const CartCheckout: React.FC<CartCheckoutProps> = ({ onBack }) => {
  const { user, cart, removeFromCart, clearCart, createOrder } = useStore();
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [paymentMethod, setPaymentMethod] = useState<string>('upi');
  const [transactionId, setTransactionId] = useState<string>('');

  // Form fields
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');

  const subtotal = cart.reduce((sum, item) => sum + item.game.price * item.quantity, 0);
  const discount = cart.reduce(
    (sum, item) =>
      sum +
      (item.game.originalPrice
        ? (item.game.originalPrice - item.game.price) * item.quantity
        : 0),
    0
  );
  const gst = subtotal * 0.18; // 18% GST
  const total = subtotal + gst;

  const formatPrice = (price: number) => {
    return `₹ ${price.toLocaleString('en-IN')}`;
  };

  const handleProceedToCheckout = () => {
    if (cart.length === 0) {
      toast.error('Your cart is empty');
      return;
    }
    setStep('checkout');
  };

  const handlePlaceOrder = () => {
    // Validate payment method inputs
    if (paymentMethod === 'upi' && !upiId) {
      toast.error('Please enter your UPI ID');
      return;
    }
    
    if (paymentMethod === 'card') {
      if (!cardNumber || !cardExpiry || !cardCvv || !cardName) {
        toast.error('Please fill in all card details');
        return;
      }
    }

    // Create order
    const txnId = createOrder(paymentMethod);
    setTransactionId(txnId);
    setStep('success');
    toast.success('Order placed successfully!');
  };

  const handleBackToStore = () => {
    setStep('cart');
    onBack();
  };

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full"
        >
          <Card className="p-8 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6"
            >
              <Check size={40} className="text-primary" />
            </motion.div>

            <h2 className="text-3xl mb-4 text-primary">Payment Successful!</h2>
            <p className="text-muted-foreground mb-6">
              Your order has been placed successfully. Games have been added to your library.
            </p>

            <div className="bg-muted/50 rounded-lg p-4 mb-6">
              <p className="text-sm text-muted-foreground mb-1">Transaction ID</p>
              <p className="font-mono">{transactionId}</p>
            </div>

            <div className="space-y-2 text-left mb-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">GST (18%)</span>
                <span>{formatPrice(gst)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-green-500">
                  <span>Discount</span>
                  <span>- {formatPrice(discount)}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-xl">
                <span>Total Paid</span>
                <span className="text-primary">{formatPrice(total)}</span>
              </div>
            </div>

            <Button onClick={handleBackToStore} className="w-full bg-primary hover:bg-primary/90">
              Back to Store
            </Button>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (step === 'checkout') {
    return (
      <div className="min-h-screen bg-background">
        <header className="sticky top-0 z-50 glassmorphism border-b border-border">
          <div className="container mx-auto px-4 py-3 flex items-center justify-between">
            <Logo size="sm" />
            <Button variant="ghost" onClick={() => setStep('cart')}>
              <ArrowLeft size={20} className="mr-2" /> Back to Cart
            </Button>
          </div>
        </header>

        <div className="container mx-auto px-4 py-8 max-w-6xl">
          <h1 className="text-3xl mb-8">Checkout</h1>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Checkout Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Billing Info */}
              <Card className="p-6">
                <h3 className="mb-4">Billing Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label>Name</Label>
                    <Input value={user?.name || ''} disabled className="bg-muted" />
                  </div>
                  <div className="col-span-2">
                    <Label>Email</Label>
                    <Input value={user?.email || ''} disabled className="bg-muted" />
                  </div>
                  <div>
                    <Label>Region</Label>
                    <Input value={user?.region || 'India'} disabled className="bg-muted" />
                  </div>
                  <div>
                    <Label>Mobile</Label>
                    <Input value={user?.mobile || 'Not provided'} disabled className="bg-muted" />
                  </div>
                </div>
              </Card>

              {/* Payment Method */}
              <Card className="p-6">
                <h3 className="mb-4">Payment Method</h3>
                
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-4">
                  {/* UPI */}
                  <div className="flex items-start space-x-3 border border-border rounded-lg p-4 cursor-pointer hover:border-primary transition-colors">
                    <RadioGroupItem value="upi" id="upi" className="mt-1" />
                    <label htmlFor="upi" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-2 mb-2">
                        <Smartphone size={20} className="text-primary" />
                        <span>UPI</span>
                      </div>
                      {paymentMethod === 'upi' && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          className="mt-3"
                        >
                          <Label>UPI ID</Label>
                          <Input
                            placeholder="yourname@upi"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            className="mt-1"
                          />
                        </motion.div>
                      )}
                    </label>
                  </div>

                  {/* Cards */}
                  <div className="flex items-start space-x-3 border border-border rounded-lg p-4 cursor-pointer hover:border-primary transition-colors">
                    <RadioGroupItem value="card" id="card" className="mt-1" />
                    <label htmlFor="card" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-2 mb-2">
                        <CreditCard size={20} className="text-primary" />
                        <span>Credit / Debit Card</span>
                      </div>
                      {paymentMethod === 'card' && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          className="mt-3 space-y-3"
                        >
                          <div>
                            <Label>Card Number</Label>
                            <Input
                              placeholder="1234 5678 9012 3456"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              maxLength={19}
                              className="mt-1"
                            />
                          </div>
                          <div className="grid grid-cols-3 gap-3">
                            <div className="col-span-2">
                              <Label>Expiry Date</Label>
                              <Input
                                placeholder="MM/YY"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                maxLength={5}
                                className="mt-1"
                              />
                            </div>
                            <div>
                              <Label>CVV</Label>
                              <Input
                                placeholder="123"
                                type="password"
                                value={cardCvv}
                                onChange={(e) => setCardCvv(e.target.value)}
                                maxLength={3}
                                className="mt-1"
                              />
                            </div>
                          </div>
                          <div>
                            <Label>Cardholder Name</Label>
                            <Input
                              placeholder="Name on card"
                              value={cardName}
                              onChange={(e) => setCardName(e.target.value)}
                              className="mt-1"
                            />
                          </div>
                        </motion.div>
                      )}
                    </label>
                  </div>

                  {/* Net Banking */}
                  <div className="flex items-start space-x-3 border border-border rounded-lg p-4 cursor-pointer hover:border-primary transition-colors">
                    <RadioGroupItem value="netbanking" id="netbanking" className="mt-1" />
                    <label htmlFor="netbanking" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-2">
                        <Building size={20} className="text-primary" />
                        <span>Net Banking</span>
                      </div>
                    </label>
                  </div>

                  {/* Wallets */}
                  <div className="flex items-start space-x-3 border border-border rounded-lg p-4 cursor-pointer hover:border-primary transition-colors">
                    <RadioGroupItem value="wallet" id="wallet" className="mt-1" />
                    <label htmlFor="wallet" className="flex-1 cursor-pointer">
                      <div className="flex items-center gap-2">
                        <Wallet size={20} className="text-primary" />
                        <span>Wallets (Paytm, PhonePe, etc.)</span>
                      </div>
                    </label>
                  </div>
                </RadioGroup>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                <h3 className="mb-4">Order Summary</h3>
                
                <div className="space-y-4 mb-6">
                  {cart.map((item) => (
                    <div key={item.game.id} className="flex gap-3">
                      <img
                        src={item.game.coverUrl}
                        alt={item.game.title}
                        className="w-16 h-16 object-cover rounded"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm">{item.game.title}</p>
                        <p className="text-primary text-sm">{formatPrice(item.game.price)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-4" />

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST (18%)</span>
                    <span>{formatPrice(gst)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-green-500">
                      <span>Discount</span>
                      <span>- {formatPrice(discount)}</span>
                    </div>
                  )}
                </div>

                <Separator className="my-4" />

                <div className="flex justify-between text-xl mb-6">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>

                <Button onClick={handlePlaceOrder} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                  Place Order
                </Button>

                <p className="text-xs text-muted-foreground text-center mt-4">
                  By placing this order, you agree to our Terms of Service
                </p>
              </Card>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Cart view
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 glassmorphism border-b border-border">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <Logo size="sm" />
          <Button variant="ghost" onClick={onBack}>
            <ArrowLeft size={20} className="mr-2" /> Continue Shopping
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <h1 className="text-3xl mb-8">Shopping Cart ({cart.length} items)</h1>

        {cart.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-muted-foreground mb-4">Your cart is empty</p>
            <Button onClick={onBack} className="bg-primary hover:bg-primary/90">
              Browse Games
            </Button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cart.map((item) => (
                <motion.div
                  key={item.game.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <Card className="p-4">
                    <div className="flex gap-4">
                      <img
                        src={item.game.coverUrl}
                        alt={item.game.title}
                        className="w-32 h-32 object-cover rounded"
                      />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1 min-w-0">
                            <h3 className="truncate mb-1">{item.game.title}</h3>
                            <p className="text-sm text-muted-foreground">
                              {item.game.developer}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              removeFromCart(item.game.id);
                              toast.success('Removed from cart');
                            }}
                          >
                            <Trash2 size={18} className="text-destructive" />
                          </Button>
                        </div>

                        <div className="flex flex-wrap gap-1 mb-3">
                          {item.game.tags.slice(0, 3).map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {item.game.platform.map((platform) => (
                              <Badge key={platform} variant="outline" className="text-xs">
                                {platform}
                              </Badge>
                            ))}
                          </div>
                          
                          <div className="text-right">
                            {item.game.originalPrice && (
                              <div className="flex items-center gap-2 justify-end">
                                <span className="text-sm text-muted-foreground line-through">
                                  {formatPrice(item.game.originalPrice)}
                                </span>
                                <Badge className="bg-destructive text-destructive-foreground">
                                  -{item.game.discount}%
                                </Badge>
                              </div>
                            )}
                            <p className="text-xl text-primary">{formatPrice(item.game.price)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}

              <Button variant="outline" onClick={clearCart} className="w-full">
                Clear Cart
              </Button>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="p-6 sticky top-24">
                <h3 className="mb-6">Order Summary</h3>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>{formatPrice(subtotal)}</span>
                  </div>
                  
                  {discount > 0 && (
                    <div className="flex justify-between text-green-500">
                      <span>Discount</span>
                      <span>- {formatPrice(discount)}</span>
                    </div>
                  )}
                  
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">GST (18%)</span>
                    <span>{formatPrice(gst)}</span>
                  </div>

                  <Separator />

                  <div className="flex justify-between text-xl">
                    <span>Total</span>
                    <span className="text-primary">{formatPrice(total)}</span>
                  </div>
                </div>

                <div className="bg-muted/50 rounded-lg p-4 mb-6">
                  <p className="text-sm text-muted-foreground mb-2">You're saving</p>
                  <p className="text-2xl text-green-500">{formatPrice(discount)}</p>
                </div>

                <Button
                  onClick={handleProceedToCheckout}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  Proceed to Checkout
                </Button>

                <p className="text-xs text-muted-foreground text-center mt-4">
                  All prices include applicable GST
                </p>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
