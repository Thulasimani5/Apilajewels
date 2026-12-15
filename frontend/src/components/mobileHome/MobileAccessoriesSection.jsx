import React from 'react';
import { Link } from 'react-router-dom';

import imgHipBelt from '../../assets/images/accessories/HipBelt.jpg';
import imgEarrings from '../../assets/images/accessories/Earrings.jpg';
import imgTikka from '../../assets/images/accessories/Tikka.jpg';
import imgMathapatti from '../../assets/images/accessories/Mathapatti.jpg';
import imgRingBracelet from '../../assets/images/accessories/RingBracelet.jpg';
import imgHairAcc from '../../assets/images/accessories/HairAcc.jpg';
import imgEarChain from '../../assets/images/accessories/Earchain.jpg';
import imgVanki from '../../assets/images/accessories/Vanki.jpg';
import imgBugadi from '../../assets/images/accessories/Bugadi.png';
import imgRings from '../../assets/images/accessories/Rings.jpg';
import imgBracelet from '../../assets/images/accessories/Bracelet.jpg';
import imgOthers from '../../assets/images/accessories/Others.jpg';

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

const MobileAccessoriesSection = () => {
  return (
    <section className="bg-white pt-[24px] pb-[28px]">
      <h2
        className="text-center text-black capitalize px-4"
        style={{
          fontFamily: "'Bacasime Antique', Georgia, serif",
          fontSize: '22px',
          letterSpacing: '-0.44px',
        }}
      >
        Shop By Accessories
      </h2>
      <div
        className="flex gap-[8px] overflow-x-auto snap-x snap-mandatory hide-scrollbar mt-[20px]"
        style={{ paddingLeft: '6px', paddingRight: '6px', scrollPaddingLeft: '6px', scrollPaddingRight: '6px' }}
      >
        {ACCESSORIES.map((item) => (
          <Link
            key={item.label}
            to={`/shop?AccessoryType=${encodeURIComponent(item.filter)}`}
            aria-label={item.label}
            className="relative flex-none snap-start overflow-hidden bg-[#2b1a10]"
            style={{ width: '173px', height: '230px' }}
          >
            <img
              src={item.img}
              alt={item.label}
              loading="lazy"
              className="w-full h-full object-cover block"
            />
            {item.showOverlayLabel && (
              <div
                className="accessories-card-overlay"
                style={{ padding: '12px 6px' }}
              >
                <span
                  className="accessories-card-label"
                  style={{
                    fontFamily: "'Bacasime Antique', Georgia, serif",
                    fontSize: '14px',
                    letterSpacing: '0.28em',
                  }}
                >
                  {item.label}
                </span>
              </div>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
};

export default MobileAccessoriesSection;
