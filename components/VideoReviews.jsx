"use client";

import React, { useState, useRef, useEffect } from 'react';
import SecIntro from '../common/SecIntro';
import { gsap } from 'gsap';
import { 
  ChevronLeft, 
  ChevronRight, 
  Play,
  Sparkles
} from 'lucide-react';

const videos = [
  {
    id: 1,
    videoUrl: "/assets/vid1.mp4",
    thumbnail: "/voices/sarthak.jpg",
    title: "Sarthak Gupta — Aviation Institute",
  },
  {
    id: 2,
    videoUrl: "/assets/Abhishhek.mp4",
    thumbnail: "/voices/abhi.jpg",
    title: "Abhishek — College & Scholarship",
  },
  {
    id: 3,
    videoUrl: "/assets/vid3.mp4",
    thumbnail: "/voices/mota.jpg",
    title: "Rajveer Singh — Student Review",
  },
  {
    id: 4,
    videoUrl: "/assets/vid2.mp4",
    thumbnail: "/voices/aakash.jpg",
    title: "Aakash Kushwaha — Oriental Bhopal",
  },
  {
    id: 7,
    videoUrl: "/assets/Aastha Prajapati .mp4",
    thumbnail: "/voices/aastha.jpg",
    title: "Aastha Prajapati — New-Gen College",
  },
];

const VideoReviews = () => {
  const [activeIndex, setActiveIndex] = useState(1);
  const [playingIndex, setPlayingIndex] = useState(null);
  const cardsRef = useRef([]);
  const videoRefs = useRef([]);

  useEffect(() => {
    const isMobile = window.innerWidth < 768;

    cardsRef.current.forEach((card, index) => {
      if (!card) return;

      const distance = index - activeIndex;
      const isCenter = distance === 0;
      
      // LOGIC: Show 3 on Large, 1 on Mobile
      const isVisible = isMobile ? isCenter : Math.abs(distance) <= 1;

      gsap.to(card, {
        autoAlpha: isVisible ? 1 : 0,
        display: isVisible ? "block" : "none",
        xPercent: isMobile ? 0 : distance * 85,
        scale: isCenter ? 1 : 0.65,
        rotateY: isMobile ? 0 : distance * -20,
        zIndex: isCenter ? 40 : 20,
        filter: isCenter ? "blur(0px)" : "blur(8px)",
        duration: 0.6,
        ease: "power2.out",
      });
    });

    // Pause non-active videos without forcing autoplay on the active video
    videoRefs.current.forEach((video, index) => {
      if (!video) return;
      if (index !== activeIndex) {
        video.pause();
        video.currentTime = 0;
      }
    });
  }, [activeIndex]);

  const handleNext = () => {
    setPlayingIndex(null);
    setActiveIndex(prev => (prev + 1) % videos.length);
  };
  const handlePrev = () => {
    setPlayingIndex(null);
    setActiveIndex(prev => (prev - 1 + videos.length) % videos.length);
  };

  const handlePlay = (index) => {
    const video = videoRefs.current[index];
    if (video) {
      setPlayingIndex(index);
      video.play().catch(() => {});
    }
  };

  const handleCardClick = (index) => {
    if (activeIndex !== index) {
      setPlayingIndex(null);
      setActiveIndex(index);
      return;
    }

    if (playingIndex !== index) {
      handlePlay(index);
    }
  };

  return (
    <section className="relative py-20 flex flex-col items-center overflow-hidden min-h-[750px] md:min-h-[820px]">
      
      <SecIntro
        badgeText="Student Stories"
        badgeIcon={<Sparkles size={14} className="text-[#3D6BE8]" />}
        prefix="Voices of"
        highlight="FinaleBeacon"
        suffix=""
      />

      <div className="relative z-10 w-full max-w-6xl h-[520px] md:h-[580px] flex items-center justify-center perspective-1500">
        
        {/* Navigation Arrows (pointer-events-none on wrapper so center card & Play button receive clicks) */}
        <div className="pointer-events-none absolute inset-x-0 sm:top-1/2 top-[102%] -translate-y-0 sm:-translate-y-1/2 flex sm:justify-between justify-center gap-10 px-6 md:px-12 z-[50]">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous video"
            className="pointer-events-auto p-4 rounded-full bg-zinc-900 text-white shadow-2xl hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next video"
            className="pointer-events-auto p-4 rounded-full bg-zinc-900 text-white shadow-2xl hover:scale-110 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        {/* Card Track */}
        <div className="relative w-full flex justify-center items-center">
          {videos.map((item, idx) => {
            const isCenter = activeIndex === idx;
            const isPlaying = playingIndex === idx;

            return (
              <div
                key={item.id}
                ref={el => cardsRef.current[idx] = el}
                onClick={() => handleCardClick(idx)}
                className={`group absolute h-[480px] md:h-[545px] aspect-[9/16] rounded-[2.6rem] bg-black overflow-hidden shadow-2xl border-[6px] border-white cursor-pointer transition-shadow duration-500 ${isCenter ? 'shadow-zinc-300' : ''}`}
              >
                <video
                  ref={el => videoRefs.current[idx] = el}
                  src={item.videoUrl}
                  poster={item.thumbnail}
                  preload="none"
                  className="w-full h-full object-cover"
                  controls={isCenter && isPlaying}
                  muted={!isCenter}
                  playsInline
                  loop
                />

                {!isPlaying && (
                  <div className="absolute inset-0 z-10">
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
                    {isCenter && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handlePlay(idx);
                          }}
                          aria-label={`Play ${item.title}`}
                          className="w-16 h-16 rounded-full bg-white/95 text-[#2667ff] shadow-2xl flex items-center justify-center hover:scale-110 group-hover:scale-110 active:scale-95 transition-transform duration-300 cursor-pointer"
                        >
                          <Play size={26} className="fill-[#2667ff] ml-1" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default VideoReviews;