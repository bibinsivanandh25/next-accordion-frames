'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';

const PANEL_WIDTH_COLLAPSED = 20;
const PANEL_WIDTH_EXPANDED = 400;
const PANEL_WIDTH_EXPANDED_MOBILE = 100;
const PANEL_GAP = 5;
const PANEL_COUNT_DESKTOP = 20;
const PANEL_COUNT_MOBILE = 10;
const BREAKPOINT_MOBILE = 1000;

const Spotlight = () => {
  const trackRef = useRef(null);
  const [trackWidth, setTrackWidth] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [focusedPanel, setFocusedPanel] = useState(0);

  const panelCount = isMobile ? PANEL_COUNT_MOBILE : PANEL_COUNT_DESKTOP;

  const expandedWidth = isMobile
    ? PANEL_WIDTH_EXPANDED_MOBILE
    : PANEL_WIDTH_EXPANDED;

  // useEffect(() => {
  //   setFocusedPanel(0);
  // }, [panelCount]);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth < BREAKPOINT_MOBILE;

      setIsMobile((prev) => {
        if (prev !== mobile) {
          setFocusedPanel(0);
        }

        return mobile;
      });
    };

    handleResize();

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setTrackWidth(entry.contentRect.width);
      setIsMobile(window.innerWidth < BREAKPOINT_MOBILE);
    });

    if (trackRef.current) observer.observe(trackRef.current);
    return () => observer.disconnect();
  }, []);

  const getPanelPosition = useCallback(
    (panelIndex: number) => {
      const totalTrackWidth =
        (panelCount - 1) * (PANEL_WIDTH_COLLAPSED + PANEL_GAP) + expandedWidth;

      const offsetToCenter = Math.max(0, (trackWidth - totalTrackWidth) / 2);

      let left = offsetToCenter;

      for (let i = 0; i < panelIndex; i++) {
        const w = i === focusedPanel ? expandedWidth : PANEL_WIDTH_COLLAPSED;
        left += w + PANEL_GAP;
      }

      const width =
        panelIndex === focusedPanel ? expandedWidth : PANEL_WIDTH_COLLAPSED;

      return { left, width };
    },
    [expandedWidth, panelCount, focusedPanel, trackWidth],
  );

  const focusPanel = useCallback((index: number) => {
    setFocusedPanel(index);
  }, []);

  const getFocusIndicatorPosition = useCallback(() => {
    return getPanelPosition(focusedPanel);
  }, [focusedPanel, getPanelPosition]);

  return (
    <section className="spotlight">
      <div className="spotlight-track" ref={trackRef}>
        <div className="spotlight-panels">
          <div
            className="spotlight-focus-indicator"
            style={getFocusIndicatorPosition()}
          />
          {Array.from({ length: 10 }, (_, i) => (
            <div
              key={`${isMobile ? 'm' : 'd'}-${i}`}
              className="spotlight-panel"
              style={getPanelPosition(i)}
              onMouseEnter={!isMobile ? () => focusPanel(i) : undefined}
              onClick={isMobile ? () => focusPanel(i) : undefined}
            >
              <Image
                className="spotlight-image"
                src={`/spotlight/spotlight-${i + 1}.jpg`}
                alt="spotlight-images"
                width={400}
                height={900}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Spotlight;
