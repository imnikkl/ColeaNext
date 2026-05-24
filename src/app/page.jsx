"use client";

import { useEffect, useState, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(ScrollTrigger);

export default function Home() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [quantity, setQuantity] = useState(1);
  const [deliveryMethod, setDeliveryMethod] = useState("Livrare");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [orderStatus, setOrderStatus] = useState({ message: "", type: "" });

  const containerRef = useRef(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  useGSAP(() => {
    if (products.length === 0) return;

    // Refresh ScrollTrigger to account for loaded products
    ScrollTrigger.refresh();

    // Hero Reveal
    gsap.from(".step-0 > *", {
        y: 40,
        opacity: 0,
        duration: 1.5,
        stagger: 0.3,
        ease: "power3.out",
        delay: 0.2
    });

    // Master SVG Animation
    gsap.set(["#swing-group-back", "#swing-group-front"], { svgOrigin: "660 410", rotation: 110 });
    gsap.set("#log-left", { svgOrigin: "400 680" });
    gsap.set("#log-right", { svgOrigin: "400 680" });

    let tl = gsap.timeline({
        scrollTrigger: {
            trigger: ".animation-section",
            start: "top top",      
            end: "+=3500",         
            scrub: 0.5,            
            pin: true,             
            anticipatePin: 1
        }
    });

    tl.to(".parallax-clouds", { x: 150, duration: 8 }, 0);
    tl.to(".parallax-hill-distant", { x: -50, duration: 8 }, 0);
    tl.to(".parallax-hill-mid", { x: -20, duration: 8 }, 0);

    tl.to(["#swing-group-back", "#swing-group-front"], {
        rotation: -15,       
        ease: "power2.in", 
        duration: 3
    }, 0)
    .to(".master-scene", {
        y: 12, 
        ease: "power2.in",
        duration: 3
    }, 0)
    .to("#log-left", {
        rotation: -105, 
        x: -180,        
        y: 80,          
        ease: "power2.out", 
        duration: 2
    }, 3) 
    .to("#log-right", {
        rotation: 110,  
        x: 180,         
        y: 80,          
        ease: "power2.out",
        duration: 2
    }, 3)
    .to(["#swing-group-back", "#swing-group-front"], {
        rotation: -25, 
        ease: "power2.out",
        duration: 1
    }, 3)
    .to(["#swing-group-back", "#swing-group-front"], {
        rotation: 5,
        ease: "power1.inOut",
        duration: 3
    }, 4)
    .to(".master-scene", {
        y: 0,
        ease: "power1.inOut",
        duration: 3
    }, 4);

    tl.to(".step-0", { opacity: 0, y: -40, duration: 0.5, ease: "power2.in" }, 0)
      .to(".step-1", { opacity: 1, y: -20, duration: 1, ease: "power2.out" }, 0.5)
      .to(".step-1", { opacity: 0, y: -40, duration: 1, ease: "power2.in" }, 2)
      .to(".step-2", { opacity: 1, y: -20, duration: 1, ease: "power2.out" }, 3.5)
      .to(".step-2", { opacity: 0, y: -40, duration: 1, ease: "power2.in" }, 6);

    gsap.from(".product-card", {
        scrollTrigger: {
            trigger: ".products-section",
            start: "top 75%",
        },
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out"
    });

    gsap.from(".footer-content", {
        scrollTrigger: {
            trigger: ".footer",
            start: "top 90%",
        },
        y: 40,
        opacity: 0,
        duration: 1.2,
        ease: "power2.out"
    });

    const navbar = document.querySelector('.navbar');
    if (navbar) {
      ScrollTrigger.create({
          trigger: ".products-section",
          start: "top 85px", 
          onEnter: () => navbar.classList.add('scrolled'),
          onLeaveBack: () => navbar.classList.remove('scrolled')
      });
    }

  }, { dependencies: [products], scope: containerRef });

  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error("Eroare la preluarea produselor:", error);
    }
  };

  const openProductModal = (product) => {
    setSelectedProduct(product);
    setQuantity(1);
    setOrderStatus({ message: "", type: "" });
    setIsModalOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeProductModal = () => {
    setIsModalOpen(false);
    document.body.style.overflow = '';
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setOrderStatus({ message: "Se procesează...", type: "" });

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct.id,
          quantity,
          customerName,
          phone,
          address: deliveryMethod === "Ridicare personala" ? "" : address,
          deliveryMethod,
          notes
        })
      });

      if (response.ok) {
        setOrderStatus({ message: "Comanda a fost trimisă cu succes!", type: "success" });
        setTimeout(() => closeProductModal(), 3000);
      } else {
        const data = await response.json();
        throw new Error(data.error || "Eroare la trimiterea comenzii");
      }
    } catch (error) {
      setOrderStatus({ message: error.message, type: "error" });
    }
  };

  const totalCost = selectedProduct ? (selectedProduct.price * quantity) : 0;

  return (
    <main ref={containerRef}>
      <nav className="navbar">
          <div className="logo">LemneColea.</div>
          <ul className="nav-links">
              <li><a href="#despre">Despre Noi</a></li>
              <li><a href="#produse">Specialități</a></li>
              <li><a href="#contact" className="btn-primary">Comandă</a></li>
          </ul>
      </nav>

      <section className="animation-section">
          <div className="animation-container">
              
              <svg className="master-scene" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                      <linearGradient id="skyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" style={{stopColor:"#D5E8F8", stopOpacity:1}} />
                          <stop offset="100%" style={{stopColor:"#EBF4FA", stopOpacity:1}} />
                      </linearGradient>
                      
                      <g id="cloud">
                          <path d="M0,0 C20,-30 60,-20 80,0 C120,-30 160,-10 160,20 C180,40 160,60 140,60 L-20,60 C-40,60 -30,20 0,0 Z" fill="#FFFFFF"/>
                      </g>
  
                      <g id="tree">
                          <rect x="-3" y="10" width="6" height="15" fill="#8E6540"/>
                          <path d="M-10,15 C-10,-5 -5,-25 0,-25 C5,-25 10,-5 10,15 Z" fill="#679B3E"/>
                      </g>
                  </defs>
  
                  <rect x="-200" y="-200" width="1400" height="1400" fill="url(#skyGrad)" />
                  
                  <g className="parallax-clouds">
                      <use href="#cloud" x="150" y="100" transform="scale(0.8)" opacity="0.9"/>
                      <use href="#cloud" x="500" y="50" transform="scale(1.2)" opacity="0.8"/>
                      <use href="#cloud" x="800" y="150" transform="scale(0.6)" opacity="0.9"/>
                  </g>
  
                  <g className="parallax-hill-distant">
                      <path d="M-150,230 Q200,300 650,550 L-150,550 Z" fill="#A2CF6E"/>
                      <use href="#tree" x="-50" y="240" />
                      <use href="#tree" x="0" y="250" />
                      <use href="#tree" x="50" y="270" />
                      <use href="#tree" x="100" y="290" />
                      <use href="#tree" x="150" y="320" />
                      <use href="#tree" x="250" y="360" />
                      <use href="#tree" x="350" y="420" />
                  </g>
  
                  <g className="parallax-hill-mid">
                      <path d="M1200,50 Q600,300 250,550 L1200,550 Z" fill="#8EC363"/>
                      <use href="#tree" x="1100" y="100" />
                      <use href="#tree" x="1000" y="130" />
                      <use href="#tree" x="900" y="150" />
                      <use href="#tree" x="850" y="170" />
                      <use href="#tree" x="800" y="220" />
                      <use href="#tree" x="700" y="280" />
                      <use href="#tree" x="600" y="360" />
                      <use href="#tree" x="500" y="440" />
                  </g>
                  
                  <path d="M1200,350 Q500,550 150,750 L1200,750 Z" fill="#7AB148"/>
                  <use href="#tree" x="950" y="400" transform="scale(1.2)"/>
                  <use href="#tree" x="800" y="480" transform="scale(1.2)"/>
                  <use href="#tree" x="650" y="550" transform="scale(1.2)"/>
                  
                  <path d="M-200,450 Q250,600 550,800 L-200,800 Z" fill="#94C560"/>
                  <use href="#tree" x="80" y="520" transform="scale(1.3)"/>
                  <use href="#tree" x="180" y="580" transform="scale(1.3)"/>
                  <use href="#tree" x="280" y="650" transform="scale(1.3)"/>
                  
                  <path d="M-200,650 Q500,750 1200,650 L1200,1200 L-200,1200 Z" fill="#8AC059"/>
                  <path d="M100,750 L105,735 M105,735 L110,750" stroke="#75A648" strokeWidth="3" fill="none"/>
                  <path d="M300,850 L305,835 M305,835 L310,850" stroke="#75A648" strokeWidth="3" fill="none"/>
                  <path d="M800,800 L805,785 M805,785 L810,800" stroke="#75A648" strokeWidth="3" fill="none"/>
  
                  <g id="left-wood" transform="translate(100, 800)">
                      <path d="M0,0 L40,-30 L120,-30 L80,0 Z" fill="#BA6F3B"/>
                      <path d="M0,0 L40,-30 L50,0 Z" fill="#E8B17A"/>
                      <path d="M-30,20 L10,-10 L90,-10 L50,20 Z" fill="#D38C53"/>
                      <path d="M-30,20 L10,-10 L20,20 Z" fill="#E8B17A"/>
                      <path d="M50,20 L90,-10 L170,-10 L130,20 Z" fill="#A55A2C"/>
                      <path d="M50,20 L90,-10 L100,20 Z" fill="#E8B17A"/>
                      <path d="M-40,80 L0,50 L80,50 L40,80 Z" fill="#C07742"/>
                      <path d="M-40,80 L0,50 L10,80 Z" fill="#F4CB9E"/>
                  </g>
  
                  <g id="right-logs" transform="translate(750, 750)">
                      <g transform="translate(20, -30)">
                          <path d="M0,0 L180,0 L180,50 L0,50 Z" fill="#BA6F3B"/>
                          <ellipse cx="0" cy="25" rx="15" ry="25" fill="#E8B17A"/>
                          <ellipse cx="0" cy="25" rx="10" ry="18" fill="none" stroke="#BA6F3B" strokeWidth="2"/>
                          <circle cx="0" cy="25" r="4" fill="#BA6F3B"/>
                      </g>
                      <g transform="translate(0, 0)">
                          <path d="M0,0 L200,0 L200,70 L0,70 Z" fill="#D38C53"/>
                          <ellipse cx="0" cy="35" rx="25" ry="35" fill="#E8B17A"/>
                          <ellipse cx="0" cy="35" rx="18" ry="25" fill="none" stroke="#D38C53" strokeWidth="3"/>
                          <circle cx="0" cy="35" r="5" fill="#D38C53"/>
                      </g>
                      <g transform="translate(-10, 80)">
                          <path d="M0,0 L220,0 L220,80 L0,80 Z" fill="#C07742"/>
                          <ellipse cx="0" cy="40" rx="30" ry="40" fill="#E8B17A"/>
                          <ellipse cx="0" cy="40" rx="22" ry="30" fill="none" stroke="#A55A2C" strokeWidth="3"/>
                          <circle cx="0" cy="40" r="6" fill="#A55A2C"/>
                      </g>
                  </g>
  
                  <g id="stump" transform="translate(400, 800)">
                      <path d="M-120,0 L-100,-120 C-50,-140 50,-140 100,-120 L120,0 Z" fill="#D38C53"/>
                      <path d="M-120,0 L-100,-120 C-100,-120 -80,-110 -60,0 Z" fill="#C07742"/>
                      <path d="M120,0 L100,-120 C100,-120 80,-110 60,0 Z" fill="#BA6F3B"/>
                      <path d="M-40,20 L-35,-110 M0,10 L5,-130 M40,20 L35,-120" stroke="#B06531" strokeWidth="5" strokeLinecap="round" fill="none"/>
                      
                      <ellipse cx="0" cy="-120" rx="120" ry="35" fill="#E8B17A"/>
                      <ellipse cx="0" cy="-120" rx="90" ry="25" fill="none" stroke="#C07742" strokeWidth="3"/>
                      <ellipse cx="0" cy="-120" rx="60" ry="15" fill="none" stroke="#C07742" strokeWidth="3"/>
                  </g>
  
                  <g id="log-left" transform="translate(400, 680)">
                      <path d="M-40,-120 L0,-120 L0,0 C-20,0 -40,-5 -40,-10 Z" fill="#BA6F3B"/>
                      <path d="M-40,-120 L0,-120 L-5,-110 L-40,-110 Z" fill="#F4CB9E"/>
                  </g>
                  
                  <g id="log-right" transform="translate(400, 680)">
                      <path d="M0,-120 L40,-120 L40,-10 C40,-5 20,0 0,0 Z" fill="#A55A2C"/>
                      <path d="M0,-120 L40,-120 L35,-110 L0,-110 Z" fill="#F4CB9E"/>
                  </g>
  
                  <g id="swing-group-back">
                      <line x1="660" y1="400" x2="590" y2="435" stroke="#C43B33" strokeWidth="35" strokeLinecap="round"/>
                      <g transform="translate(590, 435) rotate(60)">
                          <rect x="-12" y="-25" width="24" height="50" rx="12" fill="#E8D1B5"/>
                          <path d="M -4,-15 Q 6,0 -4,15" stroke="#DCA776" strokeWidth="2" fill="none"/>
                      </g>
                      <line x1="590" y1="435" x2="520" y2="458" stroke="#E2BA8F" strokeWidth="25" strokeLinecap="round"/>
                      <circle cx="520" cy="458" r="14" fill="#E2BA8F"/>
                  </g>
  
                  <g id="lumberjack">
                      <polygon points="620,600 680,610 750,830 650,820" fill="#3D6A9F"/>
                      <path d="M 645,815 L 755,825 L 750,835 L 645,825 Z" fill="#2A1B12"/>
                      <path d="M 645,825 L 750,835 Q 760,850 740,860 L 635,850 Q 635,835 645,825 Z" fill="#C08433"/>
                      <path d="M 630,850 L 740,860 L 735,875 L 625,865 Z" fill="#1A110B"/>
                      <rect x="710" y="860" width="25" height="15" fill="#0D0906" transform="rotate(5 710 860)"/>
                      <line x1="625" y1="865" x2="735" y2="875" stroke="#0D0906" strokeWidth="4" strokeDasharray="6 4" strokeLinecap="round"/>
  
                      <polygon points="550,600 640,610 640,840 520,820" fill="#4B77A6"/>
                      <path d="M 580,605 Q 550,700 550,830" stroke="#3D6A9F" strokeWidth="4" fill="none"/>
                      <path d="M 580,605 Q 590,630 590,650" stroke="#3D6A9F" strokeWidth="3" fill="none"/>
                      <path d="M 605,605 Q 610,650 600,680" stroke="#3D6A9F" strokeWidth="3" fill="none"/>
                      <path d="M 515,815 L 645,835 L 640,845 L 520,830 Z" fill="#382618"/>
                      <path d="M 520,830 L 640,845 Q 650,860 630,870 L 500,850 Q 500,835 520,830 Z" fill="#D39744"/>
                      <path d="M 525,835 L 535,840 M 522,842 L 532,847 M 518,850 L 528,855" stroke="#F4D03F" strokeWidth="2" strokeLinecap="round"/>
                      <path d="M 495,850 L 630,870 L 625,885 L 490,865 Z" fill="#2A1B12"/>
                      <rect x="600" y="870" width="25" height="15" fill="#1A110B" transform="rotate(5 600 870)"/>
                      <line x1="490" y1="865" x2="625" y2="885" stroke="#1A110B" strokeWidth="4" strokeDasharray="6 4" strokeLinecap="round"/>
  
                      <polygon points="550,580 680,590 680,610 550,600" fill="#DFE6E9"/>
                      <polygon points="545,600 685,610 685,630 545,620" fill="#382618"/>
  
                      <path d="M 600,380 C 680,360 740,390 740,440 C 740,500 700,560 680,590 L 550,580 C 540,500 570,400 600,380 Z" fill="#E85649"/>
                      <path d="M 660,370 C 720,380 740,410 740,440 C 740,500 700,560 680,590 L 650,585 C 680,500 670,400 660,370 Z" fill="#C43B33" opacity="0.4"/>
                      <path d="M 620,380 L 580,420 L 590,430 L 630,395 Z" fill="#D34B45"/>
                      <path d="M 660,375 L 690,400 L 680,410 L 650,385 Z" fill="#C43B33"/>
  
                      <path d="M 640,430 L 665,430 L 665,460 L 652,470 L 640,460 Z" fill="#C43B33" opacity="0.5"/>
                      <polygon points="638,430 667,430 652,440" fill="#B3362D" opacity="0.5"/>
  
                      <path d="M 605,385 Q 580,480 575,592" stroke="#C43B33" strokeWidth="3" fill="none"/>
                      <circle cx="598" cy="420" r="4" fill="#FFF"/>
                      <circle cx="590" cy="470" r="4" fill="#FFF"/>
                      <circle cx="582" cy="520" r="4" fill="#FFF"/>
  
                      <polygon points="620,380 660,375 660,350 620,350" fill="#F4CB9E"/>
  
                      <ellipse cx="630" cy="320" rx="35" ry="40" fill="#F4CB9E"/>
                      
                      <path d="M 595,320 C 570,380 650,400 680,360 C 710,330 680,290 660,300 C 640,310 610,310 595,320 Z" fill="#934629"/>
                      <path d="M 595,330 Q 585,335 590,345 Q 600,340 605,335" fill="#7A3A22"/>
                            
                      <ellipse cx="595" cy="315" rx="8" ry="6" fill="#F4CB9E"/>
                      <ellipse cx="665" cy="325" rx="6" ry="10" fill="#F4CB9E"/>
                      <path d="M 665,320 C 660,325 665,330 665,330" stroke="#D39744" strokeWidth="2" fill="none"/>
                      
                      <path d="M 608,310 Q 613,306 618,310 Q 613,313 608,310 Z" fill="#FFFFFF"/>
                      <circle cx="611" cy="310" r="2.5" fill="#1C2321"/>
                      <path d="M 618,304 L 605,307" stroke="#4A2613" strokeWidth="3" strokeLinecap="round" fill="none"/>
  
                      <path d="M 598,295 C 600,240 660,240 662,295 Z" fill="#D34B45"/>
                      <rect x="595" y="285" width="70" height="15" rx="5" fill="#E85649" transform="rotate(-5 630 290)"/>
                      <circle cx="630" cy="242" r="14" fill="#D34B45"/>
                      <circle cx="630" cy="242" r="8" fill="#E85649"/> 
                  </g>
  
                  <g id="swing-group-front">
                      <line x1="620" y1="440" x2="350" y2="490" stroke="#1C2321" strokeWidth="26" strokeLinecap="round"/>
                      <line x1="620" y1="440" x2="350" y2="490" stroke="#C18553" strokeWidth="22" strokeLinecap="round"/>
  
                      <g id="back-fingers" transform="translate(520, 458) rotate(10)">
                          <rect x="-12" y="-3" width="10" height="20" rx="5" fill="#E2BA8F"/>
                          <rect x="-2" y="-1" width="10" height="21" rx="5" fill="#E2BA8F"/>
                          <rect x="8" y="1" width="10" height="19" rx="5" fill="#E2BA8F"/>
                          <rect x="18" y="3" width="8" height="16" rx="4" fill="#E2BA8F"/>
                          <line x1="-2" y1="-1" x2="-2" y2="18" stroke="#DCA776" strokeWidth="1.5"/>
                          <line x1="8" y1="1" x2="8" y2="18" stroke="#DCA776" strokeWidth="1.5"/>
                          <line x1="18" y1="3" x2="18" y2="17" stroke="#DCA776" strokeWidth="1.5"/>
                      </g>
  
                      <line x1="620" y1="400" x2="530" y2="440" stroke="#E85649" strokeWidth="45" strokeLinecap="round"/>
                      <g transform="translate(530, 440) rotate(60)">
                          <rect x="-15" y="-35" width="30" height="70" rx="15" fill="#F9E2C5"/>
                          <path d="M -5,-20 Q 8,0 -5,20" stroke="#E8D1B5" strokeWidth="3" fill="none"/>
                      </g>
  
                      <line x1="530" y1="440" x2="460" y2="469" stroke="#F4CB9E" strokeWidth="32" strokeLinecap="round"/>
                      <path d="M 515,445 Q 490,450 475,465" stroke="#E2BA8F" strokeWidth="2" fill="none"/>
                      
                      <g id="axe-head" transform="translate(390, 482)">
                         <rect x="-15" y="-18" width="30" height="36" rx="3" fill="#88989A" stroke="#1C2321" strokeWidth="3"/>
                         <circle cx="0" cy="-5" r="4" fill="#1C2321"/>
                         <line x1="-15" y1="6" x2="15" y2="6" stroke="#1C2321" strokeWidth="3"/>
                         <path d="M -15,18 L 15,18 C 15,40 30,50 35,68 Q 0,85 -25,68 C -20,50 -15,40 -15,18 Z" fill="#88989A" stroke="#1C2321" strokeWidth="3" strokeLinejoin="round"/>
                         <path d="M 35,68 Q 0,85 -25,68 L -18,60 Q 0,75 28,60 Z" fill="#E0E6E8"/>
                      </g>
  
                      <circle cx="460" cy="469" r="18" fill="#F4CB9E"/>
                      <g id="front-fingers" transform="translate(460, 469) rotate(10)">
                          <rect x="-20" y="-12" width="22" height="12" rx="6" fill="#F4CB9E"/>
                          <rect x="-18" y="-3" width="12" height="22" rx="6" fill="#F4CB9E"/>
                          <rect x="-6" y="-1" width="12" height="24" rx="6" fill="#F4CB9E"/>
                          <rect x="6" y="1" width="12" height="22" rx="6" fill="#F4CB9E"/>
                          <rect x="18" y="3" width="10" height="18" rx="5" fill="#F4CB9E"/>
                          <line x1="-6" y1="-1" x2="-6" y2="20" stroke="#DCA776" strokeWidth="1.5"/>
                          <line x1="6" y1="1" x2="6" y2="20" stroke="#DCA776" strokeWidth="1.5"/>
                          <line x1="18" y1="3" x2="18" y2="18" stroke="#DCA776" strokeWidth="1.5"/>
                      </g>
                  </g>
              </svg>
              
              <div className="video-overlay"></div>
              
              <div className="video-text step-0" style={{opacity: 1}}>
                  <h1 style={{fontSize: "clamp(3rem, 6vw, 5rem)", marginBottom: "20px", lineHeight: "1.1", color: "white", textShadow: "0 4px 20px rgba(0,0,0,0.8)"}}>Căldură adusă la perfecțiune.</h1>
                  <p style={{fontSize: "clamp(1.1rem, 2vw, 1.3rem)", marginBottom: "40px", color: "#EEE", textShadow: "0 2px 10px rgba(0,0,0,0.8)"}}>Fiecare buștean este selectat, tăiat și livrat cu precizie.</p>
                  <div className="scroll-down" style={{color: "white", textShadow: "none", alignItems: "flex-start"}}>
                      Descoperă procesul
                      <div className="line" style={{backgroundColor: "white"}}></div>
                  </div>
              </div>
              
              <div className="video-text step-1">
                  <h2>Tăiere precisă</h2>
                  <p>O tehnică perfecționată de-a lungul anilor.</p>
              </div>
              
              <div className="video-text step-2">
                  <h2>Căldură supremă</h2>
                  <p>Esență tare pentru o eficiență de neegalat.</p>
              </div>
          </div>
      </section>
      <section id="produse" className="products-section">
          <div className="section-header">
              <span className="subtitle">Selecția noastră</span>
              <h2>Lemn Premium</h2>
          </div>
          <div className="products-grid" id="products-grid">
              {products.map((product, index) => (
                  <div key={product.id} className={`product-card ${index === 1 ? 'featured' : ''}`}>
                      <div className="card-image" style={{backgroundImage: `url('${product.imageUrl}')`, backgroundSize: 'cover', backgroundPosition: 'center'}}></div>
                      <div className="card-content">
                          <h3>{product.name}</h3>
                          <div className="price">{product.price} MDL <span className="unit">/ cantitate</span></div>
                          <p>{product.description}</p>
                          <button 
                            className="btn-primary" 
                            style={{marginTop: "15px", border: "none", cursor: "pointer", fontFamily: "var(--font-body)", width: "100%"}} 
                            onClick={() => openProductModal(product)}
                          >
                            Comandă Acum
                          </button>
                      </div>
                  </div>
              ))}
          </div>
      </section>

      {/* MODAL PENTRU DETALII PRODUS ȘI COMANDĂ */}
      {isModalOpen && selectedProduct && (
        <div id="productModal" className="modal-overlay active" onClick={(e) => { if(e.target.id === 'productModal') closeProductModal() }}>
            <div className="modal-content">
                <button className="modal-close" onClick={closeProductModal}>&times;</button>
                <div className="modal-body">
                    <div className="modal-product-details">
                        <div className="modal-image" style={{backgroundImage: `url('${selectedProduct.imageUrl}')`}}></div>
                        <h2>{selectedProduct.name}</h2>
                        <p>{selectedProduct.description}</p>
                        <div className="modal-price">
                            <span>{selectedProduct.price}</span> MDL <span className="unit">/ cantitate</span>
                        </div>
                    </div>
                    
                    <div className="modal-order-form">
                        <h3>Detalii Comandă</h3>
                        <form className="order-form" onSubmit={handleOrderSubmit}>
                            <div className="form-group">
                                <label>Cantitate</label>
                                <input type="number" min="1" step="0.5" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
                            </div>
            
                            <div className="form-group">
                                <label>Nume și Prenume</label>
                                <input type="text" placeholder="Ex: Ion Popescu" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
                            </div>
            
                            <div className="form-group">
                                <label>Număr de Telefon</label>
                                <input type="tel" placeholder="Ex: 07xx xxx xxx" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                            </div>
                            
                            <div className="form-group">
                                <label>Metoda de Livrare</label>
                                <div className="radio-group">
                                    <label>
                                      <input type="radio" name="deliveryMethod" value="Livrare" checked={deliveryMethod === 'Livrare'} onChange={() => setDeliveryMethod('Livrare')} /> 
                                      Livrare la domiciliu
                                    </label>
                                    <label>
                                      <input type="radio" name="deliveryMethod" value="Ridicare personala" checked={deliveryMethod === 'Ridicare personala'} onChange={() => setDeliveryMethod('Ridicare personala')} /> 
                                      Ridicare personală
                                    </label>
                                </div>
                            </div>
            
                            {deliveryMethod === 'Livrare' && (
                              <div className="form-group">
                                  <label>Adresă Completă</label>
                                  <textarea rows="2" placeholder="Strada, Numărul, Localitatea, Județul" value={address} onChange={(e) => setAddress(e.target.value)} required></textarea>
                              </div>
                            )}
                            
                            <div className="form-group">
                                <label>Notițe (Opțional)</label>
                                <textarea rows="2" placeholder="Detalii suplimentare pentru curier sau comandă..." value={notes} onChange={(e) => setNotes(e.target.value)}></textarea>
                            </div>
                            
                            <div className="order-summary">
                                <span>Total estimativ:</span>
                                <strong>{totalCost} MDL</strong>
                            </div>
            
                            <button type="submit" className="submit-btn">Finalizează Comanda</button>
                            {orderStatus.message && (
                              <div className={`order-status ${orderStatus.type}`}>{orderStatus.message}</div>
                            )}
                        </form>
                    </div>
                </div>
            </div>
        </div>
      )}

      <footer id="contact" className="footer">
          <div className="footer-content">
              <div className="footer-col">
                  <h2>Ești gata să te încălzești?</h2>
                  <p>Echipa noastră asigură livrare rapidă pe tot teritoriul Republicii Moldova.</p>
              </div>
              <div className="footer-col contact-details">
                  <div className="contact-item">
                      <span>Telefon</span>
                      <a href="tel:+37369000000">+373 69 000 000</a>
                  </div>
                  <div className="contact-item">
                      <span>Locație</span>
                      <p>Depozit Central, Chișinău</p>
                  </div>
              </div>
          </div>
          <div className="footer-bottom">
              <p>© 2026 LemneColea. Toate drepturile rezervate.</p>
          </div>
      </footer>
    </main>
  );
}
