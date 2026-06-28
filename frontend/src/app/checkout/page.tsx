"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import NotificationBell from '../../components/NotificationBell';

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateVal, setStateVal] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('India');
  const [saveNewAddress, setSaveNewAddress] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [shippingRate, setShippingRate] = useState(0);
  const [isPincodeValid, setIsPincodeValid] = useState<boolean | null>(null);
  const [pincodeMessage, setPincodeMessage] = useState('');
  const [checkingPincode, setCheckingPincode] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'ONLINE'>('COD');

  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  useEffect(() => {
    const fetchCartAndAddresses = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          router.push('/login');
          return;
        }

        // Fetch Cart
        const cartRes = await fetch(`http://${window.location.hostname}:5000/api/cart`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const cartJson = await cartRes.json();
        
        if (cartJson.success) {
          if (!cartJson.data || !cartJson.data.items || cartJson.data.items.length === 0) {
            router.push('/cart');
            return;
          } else {
            setCart(cartJson.data);
          }
        }

        // Fetch Saved Addresses
        const addrRes = await fetch(`http://${window.location.hostname}:5000/api/addresses`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const addrJson = await addrRes.json();
        if (addrJson.success && addrJson.data.length > 0) {
          setSavedAddresses(addrJson.data);
          const defaultAddr = addrJson.data.find((a: any) => a.isDefault) || addrJson.data[0];
          setSelectedAddressId(defaultAddr.id);
          // Trigger shipping rate calculation for default address
          triggerPincodeCheck(defaultAddr.zipCode, cartJson.data);
        } else {
          setShowNewAddressForm(true);
        }

      } catch (err) {
        setError('Failed to load checkout data.');
      } finally {
        setLoading(false);
      }
    };
    fetchCartAndAddresses();
  }, [router]);

  const triggerPincodeCheck = async (pin: string, currentCart: any) => {
    if (!pin || pin.length < 6) return;
    setCheckingPincode(true);
    try {
      const token = localStorage.getItem('token');
      const checkRes = await fetch(`http://${window.location.hostname}:5000/api/shipping/check-pincode/${pin}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const checkJson = await checkRes.json();
      
      if (checkJson.success && checkJson.data.deliverable) {
        setIsPincodeValid(true);
        setPincodeMessage(checkJson.data.message);
        
        const totalItems = currentCart.items.reduce((acc: number, item: any) => acc + item.quantity, 0);
        const cartTotal = currentCart.items.reduce((total: number, item: any) => total + (item.product.price * item.quantity), 0);
        
        const rateRes = await fetch(`http://${window.location.hostname}:5000/api/shipping/calculate-rate`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify({ pincode: pin, cartTotal, totalItems })
        });
        const rateJson = await rateRes.json();
        
        if (rateJson.success) {
          setShippingRate(rateJson.data.rate);
        }
      } else {
        setIsPincodeValid(false);
        setPincodeMessage(checkJson.data?.message || 'Delivery not available.');
        setShippingRate(0);
      }
    } catch (err) {
      console.error(err);
      setIsPincodeValid(false);
      setPincodeMessage('Error validating address pincode.');
      setShippingRate(0);
    } finally {
      setCheckingPincode(false);
    }
  };

  useEffect(() => {
    if (selectedAddressId && savedAddresses.length > 0) {
      const selected = savedAddresses.find(a => a.id === selectedAddressId);
      if (selected && cart) {
        triggerPincodeCheck(selected.zipCode, cart);
      }
    }
  }, [selectedAddressId, savedAddresses]);

  const calculateTotal = () => {
    if (!cart || !cart.items) return 0;
    return cart.items.reduce((total: number, item: any) => total + (item.product.price * item.quantity), 0);
  };

  const getGrandTotal = () => calculateTotal() + shippingRate;

  const handlePincodeBlur = async () => {
    if (!zipCode || zipCode.length < 6) return;
    
    setCheckingPincode(true);
    try {
      const token = localStorage.getItem('token');
      // 1. Check Pincode
      const checkRes = await fetch(`http://${window.location.hostname}:5000/api/shipping/check-pincode/${zipCode}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const checkJson = await checkRes.json();
      
      if (checkJson.success && checkJson.data.deliverable) {
        setIsPincodeValid(true);
        setPincodeMessage(checkJson.data.message);
        
        // 2. Calculate Rate
        const totalItems = cart.items.reduce((acc: number, item: any) => acc + item.quantity, 0);
        const rateRes = await fetch(`http://${window.location.hostname}:5000/api/shipping/calculate-rate`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify({ pincode: zipCode, cartTotal: calculateTotal(), totalItems })
        });
        const rateJson = await rateRes.json();
        
        if (rateJson.success) {
          setShippingRate(rateJson.data.rate);
        }
      } else {
        setIsPincodeValid(false);
        setPincodeMessage(checkJson.data?.message || 'Delivery not available.');
        setShippingRate(0);
      }
    } catch (err) {
      console.error('Pincode check error', err);
      setIsPincodeValid(false);
      setPincodeMessage('Network error checking pincode.');
      setShippingRate(0);
    } finally {
      setCheckingPincode(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      const token = localStorage.getItem('token');
      let finalAddressString = '';

      if (showNewAddressForm) {
        finalAddressString = `${address}, ${city}, ${stateVal} - ${zipCode}, ${country}`;
        
        // Save Address to profile if requested
        if (saveNewAddress) {
          await fetch(`http://${window.location.hostname}:5000/api/addresses`, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ street: address, city, state: stateVal, zipCode, country })
          });
        }
      } else {
        const selected = savedAddresses.find(a => a.id === selectedAddressId);
        if (selected) {
          finalAddressString = `${selected.street}, ${selected.city}, ${selected.state} - ${selected.zipCode}, ${selected.country}`;
        } else {
          alert('Please select or fill in a shipping address.');
          setIsProcessing(false);
          return;
        }
      }
      
      const itemsPayload = cart.items.map((item: any) => ({
        productId: item.productId,
        quantity: item.quantity
      }));

      // 1. Place Order
      const res = await fetch(`http://${window.location.hostname}:5000/api/orders`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({
          address: finalAddressString,
          items: itemsPayload
        })
      });
      const json = await res.json();

      if (!json.success) {
        alert(json.message || 'Failed to place order');
        setIsProcessing(false);
        return;
      }

      const orderId = json.data.id;

      // 2. Initialize Payment
      const payRes = await fetch(`http://${window.location.hostname}:5000/api/payments/create-order`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}` 
        },
        body: JSON.stringify({ orderId, method: paymentMethod })
      });
      const payJson = await payRes.json();

      if (!payJson.success) {
        alert('Failed to initialize payment');
        setIsProcessing(false);
        return;
      }

      // 3. Clear Cart (Common for both)
      await fetch(`http://${window.location.hostname}:5000/api/cart/clear`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (paymentMethod === 'COD') {
        router.push('/success');
        return;
      }

      if (paymentMethod === 'ONLINE') {
        const { razorpayOrderId, amount, currency, keyId } = payJson.data;

        const options = {
          key: keyId,
          amount: amount,
          currency: currency,
          name: "Kicks Ecommerce",
          description: "Test Transaction",
          order_id: razorpayOrderId,
          handler: async function (response: any) {
            // Verify Payment
            const verifyRes = await fetch(`http://${window.location.hostname}:5000/api/payments/verify`, {
              method: 'POST',
              headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
              },
              body: JSON.stringify({ 
                orderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature
               })
            });
            const verifyJson = await verifyRes.json();
            if (verifyJson.success) {
              router.push('/success');
            } else {
              alert('Payment Verification Failed!');
              setIsProcessing(false);
            }
          },
          prefill: {
            name: "Customer",
            email: "customer@example.com",
            contact: "9999999999"
          },
          theme: {
            color: "#ff4500"
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on('payment.failed', function (response: any){
          alert('Payment Failed! ' + response.error.description);
          setIsProcessing(false);
        });
        rzp.open();
      }
    } catch (err) {
      console.error(err);
      alert('Network error while placing order');
      setIsProcessing(false);
    }
  };

  if (loading) return <div style={{ padding: '5rem 2rem', textAlign: 'center', color: '#fff', backgroundColor: '#0a0a0a', minHeight: '100vh' }}>Loading checkout...</div>;
  if (error) return <div style={{ padding: '5rem 2rem', color: 'red', backgroundColor: '#0a0a0a', minHeight: '100vh' }}>{error}</div>;

  if (!cart || !cart.items) return <div style={{ padding: '5rem 2rem', textAlign: 'center', color: '#fff', backgroundColor: '#0a0a0a', minHeight: '100vh' }}>Cart is empty. Please add items before checkout.</div>;

  return (
    <div style={{ backgroundColor: '#0a0a0a', minHeight: '100vh', color: '#fff', fontFamily: 'Inter, sans-serif' }}>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      
      {/* Navbar */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem 5%', borderBottom: '1px solid #222', backgroundColor: 'rgba(10, 10, 10, 0.8)', position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(10px)' }}>
        <Link href="/" style={{ fontSize: '1.8rem', fontWeight: 800, fontFamily: 'Outfit, sans-serif', textDecoration: 'none', color: '#fff' }}>
          Kicks<span style={{ color: '#ff4500' }}>.</span> Checkout
        </Link>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <NotificationBell />
          <Link href="/cart" style={{ color: '#aaa', textDecoration: 'none', fontWeight: 600 }}>Back to Cart</Link>
        </div>
      </nav>

      {/* Main Content */}
      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '3rem 2rem' }}>
        
        <div style={{ display: 'flex', gap: '3rem', flexDirection: 'row', flexWrap: 'wrap' }}>
          
          {/* Form Section */}
          <div style={{ flex: '1 1 600px' }}>
            <h1 style={{ fontSize: '2.5rem', fontFamily: 'Outfit, sans-serif', marginBottom: '2rem' }}>Shipping Details</h1>
            
            <form onSubmit={handlePlaceOrder} style={{ backgroundColor: '#141414', padding: '2rem', borderRadius: '16px', border: '1px solid #222' }}>
              
              {savedAddresses.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem', color: '#aaa' }}>Choose Saved Address</h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {savedAddresses.map((addr) => (
                      <div 
                        key={addr.id} 
                        onClick={() => {
                          setSelectedAddressId(addr.id);
                          setShowNewAddressForm(false);
                          setIsPincodeValid(null);
                          setPincodeMessage('');
                        }}
                        style={{ 
                          padding: '1.2rem', 
                          borderRadius: '12px', 
                          border: (!showNewAddressForm && selectedAddressId === addr.id) ? '2px solid #ff4500' : '1px solid #333', 
                          backgroundColor: (!showNewAddressForm && selectedAddressId === addr.id) ? 'rgba(255, 69, 0, 0.05)' : '#0a0a0a',
                          cursor: 'pointer',
                          position: 'relative'
                        }}
                      >
                        <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <span>🏠 {addr.street}</span>
                          {addr.isDefault && <span style={{ fontSize: '0.75rem', backgroundColor: '#ff4500', color: '#fff', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>DEFAULT</span>}
                        </div>
                        <div style={{ fontSize: '0.9rem', color: '#aaa', marginTop: '0.3rem' }}>
                          {addr.city}, {addr.state} - {addr.zipCode}, {addr.country}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button 
                    type="button"
                    onClick={() => {
                      setShowNewAddressForm(true);
                      setSelectedAddressId(null);
                      setIsPincodeValid(null);
                      setPincodeMessage('');
                      setShippingRate(0);
                    }}
                    style={{ 
                      marginTop: '1rem', 
                      background: 'none', 
                      border: 'none', 
                      color: '#ff4500', 
                      fontWeight: 700, 
                      cursor: 'pointer',
                      fontSize: '0.95rem'
                    }}
                  >
                    + Deliver to a new address
                  </button>
                </div>
              )}

              {showNewAddressForm && (
                <div style={{ borderTop: savedAddresses.length > 0 ? '1px solid #222' : 'none', paddingTop: savedAddresses.length > 0 ? '1.5rem' : '0' }}>
                  <h3 style={{ marginBottom: '1.2rem', fontSize: '1.1rem', color: '#aaa' }}>New Shipping Address</h3>
                  
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa', fontWeight: 600 }}>Full Address (Street / Apt)</label>
                    <input 
                      type="text" 
                      required 
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid #333', backgroundColor: '#0a0a0a', color: '#fff', fontSize: '1rem' }} 
                      placeholder="e.g. 123 Sneakerhead St."
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa', fontWeight: 600 }}>City</label>
                      <input 
                        type="text" 
                        required 
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid #333', backgroundColor: '#0a0a0a', color: '#fff', fontSize: '1rem' }} 
                        placeholder="Mumbai"
                      />
                    </div>
                    
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa', fontWeight: 600 }}>State</label>
                      <input 
                        type="text" 
                        required 
                        value={stateVal}
                        onChange={(e) => setStateVal(e.target.value)}
                        style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid #333', backgroundColor: '#0a0a0a', color: '#fff', fontSize: '1rem' }} 
                        placeholder="Maharashtra"
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa', fontWeight: 600 }}>ZIP / Postal Code</label>
                      <input 
                        type="text" 
                        required 
                        value={zipCode}
                        onChange={(e) => {
                          setZipCode(e.target.value);
                          setIsPincodeValid(null);
                          setPincodeMessage('');
                          setShippingRate(0);
                        }}
                        onBlur={() => triggerPincodeCheck(zipCode, cart)}
                        style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: isPincodeValid === false ? '1px solid #ff4d4d' : isPincodeValid === true ? '1px solid #00ff00' : '1px solid #333', backgroundColor: '#0a0a0a', color: '#fff', fontSize: '1rem' }} 
                        placeholder="400001 (e.g., blur to check)"
                      />
                      {checkingPincode && <div style={{ color: '#00bfff', fontSize: '0.85rem', marginTop: '0.5rem' }}>Checking availability...</div>}
                      {pincodeMessage && <div style={{ color: isPincodeValid ? '#00ff00' : '#ff4d4d', fontSize: '0.85rem', marginTop: '0.5rem' }}>{pincodeMessage}</div>}
                    </div>

                    <div style={{ flex: '1 1 200px' }}>
                      <label style={{ display: 'block', marginBottom: '0.5rem', color: '#aaa', fontWeight: 600 }}>Country</label>
                      <input 
                        type="text" 
                        required 
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        style={{ width: '100%', padding: '1rem', borderRadius: '8px', border: '1px solid #333', backgroundColor: '#0a0a0a', color: '#fff', fontSize: '1rem' }} 
                        placeholder="India"
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    <input 
                      type="checkbox" 
                      id="saveNewAddress" 
                      checked={saveNewAddress} 
                      onChange={(e) => setSaveNewAddress(e.target.checked)} 
                      style={{ width: '18px', height: '18px', accentColor: '#ff4500' }} 
                    />
                    <label htmlFor="saveNewAddress" style={{ color: '#ccc', fontSize: '0.95rem', cursor: 'pointer' }}>
                      Save this address to my profile
                    </label>
                  </div>

                  {savedAddresses.length > 0 && (
                    <button 
                      type="button"
                      onClick={() => {
                        setShowNewAddressForm(false);
                        const defaultAddr = savedAddresses.find((a: any) => a.isDefault) || savedAddresses[0];
                        setSelectedAddressId(defaultAddr.id);
                      }}
                      style={{ 
                        background: 'none', 
                        border: 'none', 
                        color: '#ff4500', 
                        fontWeight: 700, 
                        cursor: 'pointer',
                        fontSize: '0.95rem',
                        marginBottom: '1rem'
                      }}
                    >
                      ← Back to saved addresses
                    </button>
                  )}
                </div>
              )}

              <div style={{ borderTop: '1px solid #333', paddingTop: '1.5rem', marginBottom: '2rem' }}>
                <h3 style={{ marginBottom: '1rem', color: '#aaa' }}>Payment Method</h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', backgroundColor: paymentMethod === 'ONLINE' ? 'rgba(255, 69, 0, 0.05)' : '#0a0a0a', border: paymentMethod === 'ONLINE' ? '1px solid #ff4500' : '1px solid #333', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.3s' }}>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="ONLINE" 
                      checked={paymentMethod === 'ONLINE'} 
                      onChange={() => setPaymentMethod('ONLINE')}
                      style={{ accentColor: '#ff4500', width: '18px', height: '18px' }} 
                    />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600 }}>Razorpay (UPI / Cards / Net Banking)</span>
                      <span style={{ fontSize: '0.85rem', color: '#aaa' }}>Pay securely online</span>
                    </div>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', backgroundColor: paymentMethod === 'COD' ? 'rgba(255, 69, 0, 0.05)' : '#0a0a0a', border: paymentMethod === 'COD' ? '1px solid #ff4500' : '1px solid #333', borderRadius: '8px', cursor: 'pointer', transition: 'all 0.3s' }}>
                    <input 
                      type="radio" 
                      name="paymentMethod" 
                      value="COD" 
                      checked={paymentMethod === 'COD'} 
                      onChange={() => setPaymentMethod('COD')}
                      style={{ accentColor: '#ff4500', width: '18px', height: '18px' }} 
                    />
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontWeight: 600 }}>Cash on Delivery (COD)</span>
                      <span style={{ fontSize: '0.85rem', color: '#aaa' }}>Pay when you receive the product</span>
                    </div>
                  </label>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isProcessing || isPincodeValid === false}
                style={{ width: '100%', backgroundColor: (isProcessing || isPincodeValid === false) ? '#555' : '#ff4500', color: '#fff', padding: '1.2rem', borderRadius: '8px', border: 'none', fontSize: '1.1rem', fontWeight: 700, cursor: (isProcessing || isPincodeValid === false) ? 'not-allowed' : 'pointer', transition: 'all 0.3s' }}
              >
                {isProcessing ? 'Processing Order...' : 'Place Order Now'}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div style={{ flex: '1 1 350px' }}>
            <div style={{ backgroundColor: '#141414', borderRadius: '16px', padding: '2rem', border: '1px solid #222', position: 'sticky', top: '100px' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', fontFamily: 'Outfit, sans-serif' }}>Your Order</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
                {cart?.items?.map((item: any) => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '1rem', borderBottom: '1px solid #222' }}>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <div style={{ width: '50px', height: '50px', backgroundColor: '#0a0a0a', borderRadius: '8px', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                         {item.product.imageUrl ? <img src={item.product.imageUrl} style={{ width: '80%' }} alt="shoe" /> : '👟'}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{item.product.name}</div>
                        <div style={{ color: '#aaa', fontSize: '0.8rem' }}>Qty: {item.quantity}</div>
                      </div>
                    </div>
                    <div style={{ fontWeight: 600 }}>₹{(item.product.price * item.quantity).toLocaleString('en-IN')}</div>
                  </div>
                ))}
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: '#aaa' }}>
                <span>Subtotal</span>
                <span>₹{calculateTotal().toLocaleString('en-IN')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem', color: '#aaa' }}>
                <span>Shipping</span>
                <span style={{ color: shippingRate === 0 ? '#00ff00' : '#fff' }}>
                  {shippingRate === 0 ? 'Free' : `₹${shippingRate.toLocaleString('en-IN')}`}
                </span>
              </div>
              
              <div style={{ borderTop: '1px dashed #444', margin: '1.5rem 0' }}></div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.4rem', fontWeight: 700 }}>
                <span>Total</span>
                <span style={{ color: '#ff4500' }}>₹{getGrandTotal().toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
