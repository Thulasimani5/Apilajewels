import React from 'react';
import { Link } from 'react-router-dom';

import imgHipBelt from '../assets/images/accessories/HipBelt.jpg';
import imgEarrings from '../assets/images/accessories/Earrings.jpg';
import imgTikka from '../assets/images/accessories/Tikka.jpg';
import imgMathapatti from '../assets/images/accessories/Mathapatti.jpg';
import imgRingBracelet from '../assets/images/accessories/RingBracelet.jpg';
import imgHairAcc from '../assets/images/accessories/HairAcc.jpg';
import imgEarChain from '../assets/images/accessories/Earchain.jpg';
import imgVanki from '../assets/images/accessories/Vanki.jpg';
import imgBugadi from '../assets/images/accessories/Bugadi.png';
import imgRings from '../assets/images/accessories/Rings.jpg';
import imgBracelet from '../assets/images/accessories/Bracelet.jpg';
import imgOthers from '../assets/images/accessories/Others.jpg';

const ACCESSORIES = [
  { label: 'HIP BELT', filter: 'Hip Belt', img: imgHipBelt },
  { label: 'EARRINGS', filter: 'Ear Rings', img: imgEarrings },
  { label: 'TIKKA', filter: 'Tikka', img: imgTikka },
  { label: 'MATHAPATTI', filter: 'Matha Patti', img: imgMathapatti },
  { label: 'RING BRACELET', filter: 'Ring Bracelet', img: imgRingBracelet },
  { label: 'HAIR ACC', filter: 'Hair Accessories', img: imgHairAcc },
  { label: 'EAR CHAIN', filter: 'Ear Chain', img: imgEarChain },
  { label: 'VANKI', filter: 'Vanki', img: imgVanki, showOverlayLabel: true },
  { label: 'BUGADI', filter: 'Bugadi', img: imgBugadi },
  { label: 'RINGS', filter: 'Ring', img: imgRings },
  { label: 'BRACELET', filter: 'Bracelet', img: imgBracelet },
  { label: 'OTHERS', filter: 'Others', img: imgOthers },
];

export default function AccessoriesGrid() {
  return (
    <section className="accessories-section">
      <h2 className="section-title">Shop By Accessories</h2>
      <div className="accessories-grid">
        {ACCESSORIES.map((item) => (
          <Link
            key={item.label}
            to={`/shop?AccessoryType=${encodeURIComponent(item.filter)}`}
            className="accessories-card"
            aria-label={item.label}
          >
            <img src={item.img} alt={item.label} loading="lazy" />
            {item.showOverlayLabel && (
              <div className="accessories-card-overlay">
                <span className="accessories-card-label">{item.label}</span>
              </div>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
