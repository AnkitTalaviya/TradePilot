import { useEffect, useRef } from "react";
import {
  ColorType,
  createChart,
  type AreaData,
  type Time
} from "lightweight-charts";

interface ChartPanelProps {
  data?: AreaData<Time>[];
  height?: number;
}

const placeholderSeries: AreaData<Time>[] = [
  { time: "2026-04-16", value: 41 },
  { time: "2026-04-17", value: 43 },
  { time: "2026-04-18", value: 42 },
  { time: "2026-04-19", value: 46 },
  { time: "2026-04-20", value: 44 },
  { time: "2026-04-21", value: 47 },
  { time: "2026-04-22", value: 49 }
];

export function ChartPanel({
  data = placeholderSeries,
  height = 320
}: ChartPanelProps) {
  const chartContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!chartContainerRef.current) {
      return;
    }

    const chart = createChart(chartContainerRef.current, {
      width: chartContainerRef.current.clientWidth,
      height,
      layout: {
        background: {
          type: ColorType.Solid,
          color: "transparent"
        },
        textColor: "rgba(148, 163, 184, 0.85)"
      },
      grid: {
        vertLines: { color: "rgba(148, 163, 184, 0.08)" },
        horzLines: { color: "rgba(148, 163, 184, 0.08)" }
      },
      rightPriceScale: {
        borderColor: "rgba(148, 163, 184, 0.14)"
      },
      timeScale: {
        borderColor: "rgba(148, 163, 184, 0.14)"
      },
      crosshair: {
        vertLine: { color: "rgba(16, 185, 129, 0.35)" },
        horzLine: { color: "rgba(16, 185, 129, 0.25)" }
      }
    });

    const series = chart.addAreaSeries({
      topColor: "rgba(16, 185, 129, 0.30)",
      bottomColor: "rgba(16, 185, 129, 0.03)",
      lineColor: "rgba(52, 211, 153, 1)",
      lineWidth: 2,
      priceLineVisible: false
    });

    series.setData(data);
    chart.timeScale().fitContent();

    const handleResize = () => {
      if (!chartContainerRef.current) {
        return;
      }

      chart.applyOptions({ width: chartContainerRef.current.clientWidth });
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      chart.remove();
    };
  }, [data, height]);

  return <div ref={chartContainerRef} className="w-full" />;
}
