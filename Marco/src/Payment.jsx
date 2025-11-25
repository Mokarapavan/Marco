import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";



// Add custom CSS animations and responsive styles
const styles = `
  @keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-20px); }
  }

  @keyframes pulse {
    0%, 100% { opacity: 0.3; transform: translate(-50%, -50%) scale(1); }
    50% { opacity: 0.6; transform: translate(-50%, -50%) scale(1.1); }
  }

  @keyframes glow {
    0%, 100% { box-shadow: 0 0 20px rgba(139,92,246,0.3); }
    50% { box-shadow: 0 0 30px rgba(139,92,246,0.6), 0 0 40px rgba(34,211,238,0.4); }
  }

  @keyframes slideIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  .payment-container {
    display: flex;
    gap: 24px;
    align-items: start;
    flex-direction: row;
    animation: slideIn 0.6s ease-out;
  }

  .payment-card {
    padding: 12px;
    border-radius: 12px;
    background: rgba(255,255,255,0.03);
    border: 1px solid rgba(255,255,255,0.05);
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  }

  .payment-card:hover {
    animation: glow 2s ease-in-out infinite;
    transform: translateY(-4px);
    box-shadow: 0 8px 25px rgba(139,92,246,0.3);
  }

  .form-input {
    width: 100%;
    padding: 14px 16px;
    border-radius: 10px;
    border: 1px solid rgba(255,255,255,0.1);
    background: rgba(255,255,255,0.05);
    color: #e6eef8;
    font-size: 14px;
    outline: none;
    transition: all 0.3s ease;
    margin-bottom: 16px;
  }

  .form-input:focus {
    border-color: #8b5cf6;
    box-shadow: 0 0 0 3px rgba(139,92,246,0.15);
    background: rgba(255,255,255,0.08);
  }

  .form-input:invalid {
    border-color: #ef4444;
  }

  .submit-btn {
    width: 100%;
    padding: 14px 24px;
    border-radius: 10px;
    border: none;
    background: linear-gradient(135deg, #8b5cf6, #22d3ee);
    color: #ffffff;
    cursor: pointer;
    font-size: 16px;
    font-weight: 600;
    transition: all 0.3s ease;
    box-shadow: 0 4px 15px rgba(139,92,246,0.4);
    position: relative;
    overflow: hidden;
  }

  .submit-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px rgba(139,92,246,0.5);
  }

  .submit-btn:active {
    transform: translateY(0);
  }

  .submit-btn::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
    transition: left 0.5s;
  }

  .submit-btn:hover::before {
    left: 100%;
  }

  .price-display {
    font-size: 32px;
    font-weight: 700;
    color: #e6eef8;
    margin-bottom: 8px;
    text-shadow: 0 2px 4px rgba(0,0,0,0.3);
  }

  .feature-list li {
    margin-bottom: 8px;
    font-size: 16px;
    color: #9ca3af;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .feature-list li::before {
    content: '✓';
    color: #22c55e;
    font-weight: bold;
  }

  .payment-methods-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
    gap: 16px;
    margin-bottom: 20px;
  }

  .security-badge {
    padding: 14px;
    border-radius: 8px;
    background: rgba(34,197,94,0.1);
    border: 1px solid rgba(34,197,94,0.2);
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .message-box {
    margin-top: 24px;
    padding: 16px;
    border-radius: 12px;
    font-size: 14px;
    font-weight: 500;
    animation: slideIn 0.4s ease-out;
  }

  .footer-info {
    margin-top: 24px;
    padding: 14px;
    border-radius: 10px;
    background: rgba(255,255,255,0.02);
    border: 1px solid rgba(255,255,255,0.03);
  }

  .cancel-btn {
    margin-top: 20px;
    padding: 12px 24px;
    border-radius: 10px;
    border: none;
    background: #3b82f6;
    color: #ffffff;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    transition: all 0.3s ease;
  }

  .cancel-btn:hover {
    background: #2563eb;
    transform: translateY(-1px);
    box-shadow: 0 4px 12px rgba(59,130,246,0.3);
  }

  /* Responsive Design */
  @media (max-width: 768px) {
    .payment-container {
      flex-direction: column;
      gap: 20px;
    }

    .price-display {
      font-size: 28px;
    }

    .payment-methods-grid {
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 12px;
    }

    .form-input {
      padding: 12px 14px;
      font-size: 16px; /* Prevent zoom on iOS */
    }

    .submit-btn {
      padding: 16px 24px;
      font-size: 18px;
    }
  }

  @media (max-width: 480px) {
    .payment-methods-grid {
      grid-template-columns: 1fr;
    }

    .price-display {
      font-size: 24px;
    }

    .feature-list li {
      font-size: 14px;
    }
  }
`;

// Simple Marco Logo Component
function MarcoLogo({ size = 60 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      style={{ marginBottom: 20 }}
    >
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="none" stroke="#e6eef8" strokeWidth="1.5" opacity="0.8" />
      <ellipse cx="32" cy="32" rx="28" ry="10" fill="none" stroke="url(#logoGrad)" strokeWidth="2" opacity="0.9" />
      <ellipse cx="32" cy="32" rx="28" ry="10" fill="none" stroke="url(#logoGrad)" strokeWidth="2" opacity="0.5" transform="rotate(90 32 32)" />
      {[{ x: 18, h: 16 }, { x: 24, h: 26 }, { x: 32, h: 34 }, { x: 40, h: 26 }, { x: 46, h: 16 }].map((b, i) => (
        <rect key={i} x={b.x} y={32 - b.h / 2} width="4" height={b.h} rx="2" fill="url(#logoGrad)" />
      ))}
    </svg>
  );
}

export default function Payment() {
  const [message, setMessage] = useState("");
  const [paymentTime, setPaymentTime] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    cardNumber: "",
    expiry: "",
    cvc: "",
  });
  const navigate = useNavigate();

  // Razorpay key - replace with your actual Razorpay key
  const razorpayKey = "rzp_test_your_key_here"; // Replace with your Razorpay test key

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    let formattedValue = value;

    if (name === "cardNumber") {
      // Format card number with spaces every 4 digits
      formattedValue = value.replace(/\s/g, "").replace(/(\d{4})/g, "$1 ").trim();
    } else if (name === "expiry") {
      // Format expiry as MM/YY
      formattedValue = value.replace(/\D/g, "").replace(/(\d{2})(\d{0,2})/, "$1/$2").slice(0, 5);
    } else if (name === "cvc") {
      // Limit CVC to 3-4 digits
      formattedValue = value.replace(/\D/g, "").slice(0, 4);
    }

    setFormData({ ...formData, [name]: formattedValue });
  };

  const handlePayment = (e) => {
    e.preventDefault();
    const options = {
      key: razorpayKey,
      amount: 5900, // Amount in paise (₹59 = 5900 paise)
      currency: "INR",
      name: "Marco Songs",
      description: "Monthly Subscription",
      image: "https://example.com/logo.png", // Replace with your logo URL
      handler: function (response) {
        console.log("Payment successful:", response);
        const now = new Date().toLocaleString();
        setPaymentTime(now);
        setMessage(`Subscription successful! Welcome to Marco Songs. Payment ID: ${response.razorpay_payment_id}`);
      },
      prefill: {
        name: formData.name,
        email: formData.email,
        contact: "9999999999",
      },
      notes: {
        address: "Marco Songs Subscription",
      },
      theme: {
        color: "#8b5cf6",
      },
    };
    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: styles }} />
      <div style={{
        minHeight: "100vh",
        display: "flex",
        gap: 24,
        padding: 28,
        background: "radial-gradient(1200px 600px at 15% 10%, rgba(139,92,246,0.14), transparent 12%), radial-gradient(800px 400px at 85% 80%, rgba(34,211,238,0.12), transparent 16%), linear-gradient(180deg,#030712,#071025)",
        color: "#e6eef8",
        fontFamily: "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif",
        position: "relative",
        overflow: "hidden"
      }}>
        {/* Enhanced Background decorative elements */}
        <div style={{
          position: "absolute",
          top: "10%",
          left: "10%",
          width: 250,
          height: 250,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(139,92,246,0.15) 0%, transparent 70%)",
          filter: "blur(50px)",
          animation: "float 6s ease-in-out infinite"
        }} />
        <div style={{
          position: "absolute",
          bottom: "10%",
          right: "10%",
          width: 200,
          height: 200,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(34,211,238,0.15) 0%, transparent 70%)",
          filter: "blur(40px)",
          animation: "float 8s ease-in-out infinite reverse"
        }} />
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          width: 300,
          height: 300,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(168,85,247,0.05) 0%, transparent 70%)",
          filter: "blur(60px)",
          transform: "translate(-50%, -50%)",
          animation: "pulse 10s ease-in-out infinite"
        }} />

        <div style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 18,
          textAlign: "center",
          position: "relative",
          zIndex: 1
        }}>
          <MarcoLogo />

          <h1 style={{
            margin: "0 0 24px 0",
            fontSize: 28,
            fontWeight: 700,
            background: "linear-gradient(90deg, #8b5cf6, #22d3ee)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text"
          }}>
            Subscribe to Marco Songs
          </h1>

          <div className="payment-container">
            {/* Left Column: Subscription Details and Payment Methods */}
            <div style={{ flex: 1 }}>
              <div style={{
                marginBottom: 24,
                padding: 16,
                borderRadius: 12,
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.05)"
              }}>
                <p className="price-display">
                  ₹59 <span style={{ fontSize: 18, color: "#9ca3af" }}>/ month</span>
                </p>
                <ul className="feature-list">
                  <li>Ad-free listening experience</li>
                  <li>Unlimited offline downloads</li>
                  <li>High-quality audio streaming</li>
                  <li>Priority customer support</li>
                  <li>Cancel anytime, no commitments</li>
                </ul>

                {/* Payment Methods */}
                <div style={{
                  marginTop: 16,
                  padding: 16,
                  borderRadius: 8,
                  background: "rgba(255,255,255,0.02)",
                  border: "1px solid rgba(255,255,255,0.03)"
                }}>
                  <h3 style={{
                    margin: "0 0 12px 0",
                    fontSize: 16,
                    fontWeight: 600,
                    color: "#e6eef8"
                  }}>
                    Choose Payment Method
                  </h3>

                  <div className="payment-methods-grid">
                    {/* Credit/Debit Cards */}
                    <div className="payment-card" style={{
                      padding: 12,
                      borderRadius: 8,
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.05)",
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                    onMouseOver={(e) => {
                      e.target.style.background = "rgba(255,255,255,0.08)";
                      e.target.style.borderColor = "#8b5cf6";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.background = "rgba(255,255,255,0.03)";
                      e.target.style.borderColor = "rgba(255,255,255,0.05)";
                    }}
                    >
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 8
                      }}>
                        <div style={{
                          fontSize: 20,
                          color: "#8b5cf6"
                        }}>
                          💳
                        </div>
                        <div style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "#e6eef8"
                        }}>
                          Card
                        </div>
                      </div>
                      <div style={{
                        fontSize: 11,
                        color: "#9ca3af",
                        textAlign: "left"
                      }}>
                        Visa, Mastercard, American Express, RuPay
                      </div>
                    </div>

                    {/* Net Banking */}
                    <div style={{
                      padding: 12,
                      borderRadius: 8,
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.05)",
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                    onMouseOver={(e) => {
                      e.target.style.background = "rgba(255,255,255,0.08)";
                      e.target.style.borderColor = "#22d3ee";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.background = "rgba(255,255,255,0.03)";
                      e.target.style.borderColor = "rgba(255,255,255,0.05)";
                    }}
                    >
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 8
                      }}>
                        <div style={{
                          fontSize: 20,
                          color: "#22d3ee"
                        }}>
                          🏦
                        </div>
                        <div style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "#e6eef8"
                        }}>
                          Net Banking
                        </div>
                      </div>
                      <div style={{
                        fontSize: 11,
                        color: "#9ca3af",
                        textAlign: "left"
                      }}>
                        HDFC, ICICI, SBI, Axis & 50+ banks
                      </div>
                    </div>

                    {/* UPI */}
                    <div style={{
                      padding: 12,
                      borderRadius: 8,
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.05)",
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                    onMouseOver={(e) => {
                      e.target.style.background = "rgba(255,255,255,0.08)";
                      e.target.style.borderColor = "#22c55e";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.background = "rgba(255,255,255,0.03)";
                      e.target.style.borderColor = "rgba(255,255,255,0.05)";
                    }}
                    >
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 8
                      }}>
                        <div style={{
                          fontSize: 20,
                          color: "#22c55e"
                        }}>
                          📱
                        </div>
                        <div style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "#e6eef8"
                        }}>
                          UPI
                        </div>
                      </div>
                      <div style={{
                        fontSize: 11,
                        color: "#9ca3af",
                        textAlign: "left"
                      }}>
                        GPay, PhonePe, Paytm, BHIM UPI
                      </div>
                    </div>

                    {/* Wallets */}
                    <div style={{
                      padding: 12,
                      borderRadius: 8,
                      background: "rgba(255,255,255,0.03)",
                      border: "1px solid rgba(255,255,255,0.05)",
                      cursor: "pointer",
                      transition: "all 0.2s ease"
                    }}
                    onMouseOver={(e) => {
                      e.target.style.background = "rgba(255,255,255,0.08)";
                      e.target.style.borderColor = "#f59e0b";
                    }}
                    onMouseOut={(e) => {
                      e.target.style.background = "rgba(255,255,255,0.03)";
                      e.target.style.borderColor = "rgba(255,255,255,0.05)";
                    }}
                    >
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        marginBottom: 8
                      }}>
                        <div style={{
                          fontSize: 20,
                          color: "#f59e0b"
                        }}>
                          👛
                        </div>
                        <div style={{
                          fontSize: 14,
                          fontWeight: 600,
                          color: "#e6eef8"
                        }}>
                          Wallets
                        </div>
                      </div>
                      <div style={{
                        fontSize: 11,
                        color: "#9ca3af",
                        textAlign: "left"
                      }}>
                        Mobikwik, Ola Money, Amazon Pay
                      </div>
                    </div>
                  </div>

                  <div style={{
                    padding: 12,
                    borderRadius: 6,
                    background: "rgba(34,197,94,0.1)",
                    border: "1px solid rgba(34,197,94,0.2)"
                  }}>
                    <div style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      marginBottom: 8
                    }}>
                      <span style={{ fontSize: 16 }}>🛡️</span>
                      <span style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#22c55e"
                      }}>
                        100% Secure Payment
                      </span>
                    </div>
                    <p style={{
                      margin: 0,
                      fontSize: 11,
                      color: "#9ca3af",
                      lineHeight: 1.4
                    }}>
                      Your payment information is encrypted and secure. We use industry-standard SSL encryption and comply with PCI DSS standards.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Payment Form */}
            <div style={{ flex: 1 }}>
              <form onSubmit={handlePayment}>
                <input
                  type="text"
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Email Address"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                />
                <input
                  type="text"
                  name="cardNumber"
                  placeholder="Card Number"
                  value={formData.cardNumber}
                  onChange={handleInputChange}
                  required
                  className="form-input"
                />
                <div style={{ display: "flex", gap: 12 }}>
                  <input
                    type="text"
                    name="expiry"
                    placeholder="MM/YY"
                    value={formData.expiry}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                    style={{ marginBottom: 0 }}
                  />
                  <input
                    type="text"
                    name="cvc"
                    placeholder="CVC"
                    value={formData.cvc}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                    style={{ marginBottom: 0 }}
                  />
                </div>

                <button type="submit" className="submit-btn">
                  Subscribe Now
                </button>
              </form>
            </div>
          </div>

          {message && (
            <div style={{
              marginTop: 24,
              padding: 16,
              borderRadius: 12,
              background: message.includes("successful") ? "rgba(34,197,94,0.1)" : "rgba(239,68,68,0.1)",
              border: `1px solid ${message.includes("successful") ? "#22c55e" : "#ef4444"}`,
              color: message.includes("successful") ? "#22c55e" : "#ef4444",
              fontSize: 14,
              fontWeight: 500
            }}>
              <div style={{ marginBottom: 8 }}>
                {message.includes("successful") ? "✅" : "❌"} {message.split('.')[0]}
              </div>
              {paymentTime && (
                <div style={{ fontSize: 12, opacity: 0.8 }}>
                  Transaction Time: {paymentTime}
                </div>
              )}
            </div>
          )}

          <div style={{
            marginTop: 24,
            padding: 12,
            borderRadius: 8,
            background: "rgba(255,255,255,0.02)",
            border: "1px solid rgba(255,255,255,0.03)"
          }}>
            <p style={{
              margin: 0,
              fontSize: 12,
              color: "#9ca3af",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8
            }}>
              🔒 Secure payment powered by Razorpay • Cancel anytime
            </p>
          </div>

          <button
            onClick={() => navigate("/home")}
            style={{
              marginTop: 16,
              padding: "12px 24px",
              borderRadius: 8,
              border: "none",
              background: "#3b82f6",
              color: "#ffffff",
              cursor: "pointer",
              fontSize: 14,
              fontWeight: 500,
              transition: "all 0.2s ease"
            }}
            onMouseOver={(e) => {
              e.target.style.background = "#2563eb";
              e.target.style.transform = "translateY(-1px)";
            }}
            onMouseOut={(e) => {
              e.target.style.background = "#3b82f6";
              e.target.style.transform = "translateY(0)";
            }}
          >
            Cancel & Return to Home
          </button>
        </div>
      </div>
    </>
  );
}
