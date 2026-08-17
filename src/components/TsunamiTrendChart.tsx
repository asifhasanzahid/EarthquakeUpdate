import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { Earthquake } from '../types/earthquake';
import {
  getSeismicRegionTsunamiProfile,
  evaluateEventTsunamiPotential,
  TsunamiTrendDataPoint,
  NotableTsunamiEvent,
  SeismicRegionTsunamiProfile,
} from '../data/tsunamiHistory';
import {
  Waves,
  TrendingUp,
  AlertTriangle,
  ShieldAlert,
  Info,
  Calendar,
  Layers,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Maximize2,
  Minimize2,
  Anchor,
  Radio,
} from 'lucide-react';

interface TsunamiTrendChartProps {
  earthquake: Earthquake;
  className?: string;
}

type TimeRangeFilter = 'all' | 'modern' | 'recent';
type MetricMode = 'frequency' | 'runup' | 'combined';

export const TsunamiTrendChart: React.FC<TsunamiTrendChartProps> = ({
  earthquake,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  // States
  const [timeRange, setTimeRange] = useState<TimeRangeFilter>('all');
  const [metricMode, setMetricMode] = useState<MetricMode>('frequency');
  const [selectedEvent, setSelectedEvent] = useState<NotableTsunamiEvent | null>(null);
  const [hoveredDataPoint, setHoveredDataPoint] = useState<TsunamiTrendDataPoint | null>(null);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [showLandmarkPins, setShowLandmarkPins] = useState<boolean>(true);

  // Retrieve regional profile and event potential
  const regionProfile: SeismicRegionTsunamiProfile = useMemo(() => {
    return getSeismicRegionTsunamiProfile(earthquake);
  }, [earthquake]);

  const eventPotential = useMemo(() => {
    return evaluateEventTsunamiPotential(earthquake);
  }, [earthquake]);

  // Filter historical data based on time range
  const filteredData = useMemo(() => {
    let data = [...regionProfile.historicalTrends];
    if (timeRange === 'modern') {
      data = data.filter((d) => d.year >= 1960);
    } else if (timeRange === 'recent') {
      data = data.filter((d) => d.year >= 2000);
    }
    return data;
  }, [regionProfile, timeRange]);

  // Filter notable landmarks based on time range
  const filteredLandmarks = useMemo(() => {
    let events = [...regionProfile.notableLandmarks];
    if (timeRange === 'modern') {
      events = events.filter((e) => e.year >= 1960);
    } else if (timeRange === 'recent') {
      events = events.filter((e) => e.year >= 2000);
    }
    return events;
  }, [regionProfile, timeRange]);

  // D3 Chart Rendering Effect
  useEffect(() => {
    if (!svgRef.current || !containerRef.current || filteredData.length === 0) return;

    // Clear previous SVG contents
    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    // Get container dimensions
    const containerWidth = containerRef.current.clientWidth || 640;
    const height = isExpanded ? 440 : 320;
    const margin = {
      top: 30,
      right: metricMode === 'combined' ? 65 : 35,
      bottom: 45,
      left: 55,
    };
    const width = containerWidth;
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    if (innerWidth <= 0 || innerHeight <= 0) return;

    // Set SVG viewBox and dimensions
    svg.attr('viewBox', `0 0 ${width} ${height}`).attr('width', '100%').attr('height', height);

    // SVG Defs: Gradients & Filters
    const defs = svg.append('defs');

    // 1. Primary Frequency Area Gradient (Cyan / Blue)
    const areaGradient = defs
      .append('linearGradient')
      .attr('id', 'tsunami-freq-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    areaGradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#06b6d4')
      .attr('stop-opacity', 0.45);

    areaGradient
      .append('stop')
      .attr('offset', '70%')
      .attr('stop-color', '#0284c7')
      .attr('stop-opacity', 0.12);

    areaGradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#0f172a')
      .attr('stop-opacity', 0.0);

    // 2. Destructive Area Gradient (Amber / Rose)
    const destructiveGradient = defs
      .append('linearGradient')
      .attr('id', 'tsunami-destructive-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    destructiveGradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#f59e0b')
      .attr('stop-opacity', 0.35);

    destructiveGradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#f59e0b')
      .attr('stop-opacity', 0.0);

    // 3. Runup Gradient (Rose / Purple)
    const runupGradient = defs
      .append('linearGradient')
      .attr('id', 'tsunami-runup-gradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%');

    runupGradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', '#f43f5e')
      .attr('stop-opacity', 0.4);

    runupGradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', '#a855f7')
      .attr('stop-opacity', 0.0);

    // Glow filter for highlighted lines
    const filter = defs
      .append('filter')
      .attr('id', 'glow')
      .attr('x', '-20%')
      .attr('y', '-20%')
      .attr('width', '140%')
      .attr('height', '140%');
    filter.append('feGaussianBlur').attr('stdDeviation', '2.5').attr('result', 'coloredBlur');
    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Main Chart Group
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // X Scale: Years
    const xExtent = d3.extent(filteredData, (d: TsunamiTrendDataPoint) => d.year) as [number, number];
    const xScale = d3
      .scaleLinear()
      .domain([xExtent[0] || 1900, xExtent[1] || 2025])
      .range([0, innerWidth]);

    // Primary Y Scale: Event Counts
    const maxEvents = d3.max(filteredData, (d: TsunamiTrendDataPoint) => d.eventCount) || 30;
    const yFreqScale = d3
      .scaleLinear()
      .domain([0, Math.ceil(maxEvents * 1.15)])
      .range([innerHeight, 0])
      .nice();

    // Secondary Y Scale: Max Runup Height (Meters)
    const maxRunup = d3.max(filteredData, (d: TsunamiTrendDataPoint) => d.maxRunupMeters) || 30;
    const yRunupScale = d3
      .scaleLinear()
      .domain([0, Math.ceil(maxRunup * 1.2)])
      .range([innerHeight, 0])
      .nice();

    // Active Y scale depending on mode
    const primaryYScale = metricMode === 'runup' ? yRunupScale : yFreqScale;

    // Draw Grid Lines (Horizontal)
    const gridYScale = primaryYScale;
    g.append('g')
      .attr('class', 'grid-lines')
      .selectAll('line')
      .data(gridYScale.ticks(5))
      .enter()
      .append('line')
      .attr('x1', 0)
      .attr('x2', innerWidth)
      .attr('y1', (d) => gridYScale(d))
      .attr('y2', (d) => gridYScale(d))
      .attr('stroke', '#334155')
      .attr('stroke-width', 0.7)
      .attr('stroke-dasharray', '3, 4')
      .attr('opacity', 0.45);

    // Bottom X-Axis
    const xAxis = d3
      .axisBottom(xScale)
      .ticks(Math.min(filteredData.length, 8))
      .tickFormat((d) => `${d}s`);

    g.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .call((axis) => {
        axis.select('.domain').attr('stroke', '#475569').attr('stroke-width', 1);
        axis.selectAll('.tick line').attr('stroke', '#475569');
        axis
          .selectAll('.tick text')
          .attr('fill', '#94a3b8')
          .attr('font-size', '11px')
          .attr('font-family', 'sans-serif')
          .attr('dy', '10px');
      });

    // Left Y-Axis
    const yAxisLeft = d3.axisLeft(primaryYScale).ticks(5);

    g.append('g')
      .attr('class', 'y-axis-left')
      .call(yAxisLeft)
      .call((axis) => {
        axis.select('.domain').attr('stroke', '#475569').attr('stroke-width', 1);
        axis.selectAll('.tick line').attr('stroke', '#475569');
        axis
          .selectAll('.tick text')
          .attr('fill', '#94a3b8')
          .attr('font-size', '11px')
          .attr('font-family', 'sans-serif')
          .attr('dx', '-4px');
      });

    // Left Y-Axis Label
    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('y', -42)
      .attr('x', -innerHeight / 2)
      .attr('text-anchor', 'middle')
      .attr('fill', metricMode === 'runup' ? '#fb7185' : '#38bdf8')
      .attr('font-size', '10.5px')
      .attr('font-weight', 'bold')
      .attr('letter-spacing', '0.04em')
      .text(
        metricMode === 'runup'
          ? 'MAX WAVE RUNUP HEIGHT (METERS)'
          : 'RECORDED TSUNAMI FREQUENCY / DECADE'
      );

    // Right Y-Axis (Combined Mode only)
    if (metricMode === 'combined') {
      const yAxisRight = d3.axisRight(yRunupScale).ticks(5);
      g.append('g')
        .attr('class', 'y-axis-right')
        .attr('transform', `translate(${innerWidth},0)`)
        .call(yAxisRight)
        .call((axis) => {
          axis.select('.domain').attr('stroke', '#475569').attr('stroke-width', 1);
          axis.selectAll('.tick line').attr('stroke', '#475569');
          axis
            .selectAll('.tick text')
            .attr('fill', '#fb7185')
            .attr('font-size', '11px')
            .attr('font-family', 'sans-serif')
            .attr('dx', '4px');
        });

      // Right Axis Label
      g.append('text')
        .attr('transform', 'rotate(90)')
        .attr('y', -innerWidth - 50)
        .attr('x', innerHeight / 2)
        .attr('text-anchor', 'middle')
        .attr('fill', '#fb7185')
        .attr('font-size', '10.5px')
        .attr('font-weight', 'bold')
        .text('MAX RUNUP (m)');
    }

    // -------------------------------------------------------------
    // LINE & AREA GENERATORS
    // -------------------------------------------------------------

    // 1. Total Frequency Series
    if (metricMode === 'frequency' || metricMode === 'combined') {
      const freqAreaGen = d3
        .area<TsunamiTrendDataPoint>()
        .x((d) => xScale(d.year))
        .y0(innerHeight)
        .y1((d) => yFreqScale(d.eventCount))
        .curve(d3.curveMonotoneX);

      const freqLineGen = d3
        .line<TsunamiTrendDataPoint>()
        .x((d) => xScale(d.year))
        .y((d) => yFreqScale(d.eventCount))
        .curve(d3.curveMonotoneX);

      // Area
      g.append('path')
        .datum(filteredData)
        .attr('fill', 'url(#tsunami-freq-gradient)')
        .attr('d', freqAreaGen);

      // Main Line
      const freqPath = g
        .append('path')
        .datum(filteredData)
        .attr('fill', 'none')
        .attr('stroke', '#06b6d4')
        .attr('stroke-width', 2.8)
        .attr('stroke-linejoin', 'round')
        .attr('stroke-linecap', 'round')
        .attr('filter', 'url(#glow)')
        .attr('d', freqLineGen);

      // Animate line stroke drawing
      const pathLength = freqPath.node()?.getTotalLength() || 0;
      freqPath
        .attr('stroke-dasharray', `${pathLength} ${pathLength}`)
        .attr('stroke-dashoffset', pathLength)
        .transition()
        .duration(800)
        .ease(d3.easeCubicOut)
        .attr('stroke-dashoffset', 0);

      // Destructive Waves Line
      const destructiveLineGen = d3
        .line<TsunamiTrendDataPoint>()
        .x((d) => xScale(d.year))
        .y((d) => yFreqScale(d.destructiveCount))
        .curve(d3.curveMonotoneX);

      g.append('path')
        .datum(filteredData)
        .attr('fill', 'none')
        .attr('stroke', '#f59e0b')
        .attr('stroke-width', 2)
        .attr('stroke-dasharray', '5, 4')
        .attr('d', destructiveLineGen);

      // Data Points on Frequency Line
      g.selectAll('.freq-point')
        .data(filteredData)
        .enter()
        .append('circle')
        .attr('class', 'freq-point')
        .attr('cx', (d: TsunamiTrendDataPoint) => xScale(d.year))
        .attr('cy', (d: TsunamiTrendDataPoint) => yFreqScale(d.eventCount))
        .attr('r', 4.5)
        .attr('fill', '#0891b2')
        .attr('stroke', '#e0f2fe')
        .attr('stroke-width', 2)
        .style('cursor', 'pointer');
    }

    // 2. Maximum Wave Runup Height Series
    if (metricMode === 'runup' || metricMode === 'combined') {
      const runupY = metricMode === 'combined' ? yRunupScale : primaryYScale;

      const runupAreaGen = d3
        .area<TsunamiTrendDataPoint>()
        .x((d: TsunamiTrendDataPoint) => xScale(d.year))
        .y0(innerHeight)
        .y1((d: TsunamiTrendDataPoint) => runupY(d.maxRunupMeters))
        .curve(d3.curveMonotoneX);

      const runupLineGen = d3
        .line<TsunamiTrendDataPoint>()
        .x((d: TsunamiTrendDataPoint) => xScale(d.year))
        .y((d: TsunamiTrendDataPoint) => runupY(d.maxRunupMeters))
        .curve(d3.curveMonotoneX);

      if (metricMode === 'runup') {
        g.append('path')
          .datum(filteredData)
          .attr('fill', 'url(#tsunami-runup-gradient)')
          .attr('d', runupAreaGen);
      }

      const runupPath = g
        .append('path')
        .datum(filteredData)
        .attr('fill', 'none')
        .attr('stroke', '#f43f5e')
        .attr('stroke-width', 2.5)
        .attr('stroke-linejoin', 'round')
        .attr('stroke-linecap', 'round')
        .attr('d', runupLineGen);

      // Points on Runup Line
      g.selectAll('.runup-point')
        .data(filteredData)
        .enter()
        .append('circle')
        .attr('class', 'runup-point')
        .attr('cx', (d: TsunamiTrendDataPoint) => xScale(d.year))
        .attr('cy', (d: TsunamiTrendDataPoint) => runupY(d.maxRunupMeters))
        .attr('r', 4)
        .attr('fill', '#e11d48')
        .attr('stroke', '#ffe4e6')
        .attr('stroke-width', 1.8)
        .style('cursor', 'pointer');
    }

    // -------------------------------------------------------------
    // HISTORICAL LANDMARK EVENT PINS (M8.5+ or Famous Catastrophes)
    // -------------------------------------------------------------
    if (showLandmarkPins && filteredLandmarks.length > 0) {
      const pinGroup = g.append('g').attr('class', 'landmark-pins');

      filteredLandmarks.forEach((event) => {
        const xPos = xScale(event.year);
        if (xPos < 0 || xPos > innerWidth) return;

        // Vertical indicator line
        pinGroup
          .append('line')
          .attr('x1', xPos)
          .attr('x2', xPos)
          .attr('y1', 0)
          .attr('y2', innerHeight)
          .attr('stroke', '#ec4899')
          .attr('stroke-width', 1.2)
          .attr('stroke-dasharray', '2, 3')
          .attr('opacity', 0.65);

        // Pin diamond or circle top marker
        const marker = pinGroup
          .append('g')
          .attr('transform', `translate(${xPos}, 8)`)
          .style('cursor', 'pointer')
          .on('click', () => setSelectedEvent(event));

        marker
          .append('circle')
          .attr('r', 7)
          .attr('fill', '#ec4899')
          .attr('stroke', '#ffffff')
          .attr('stroke-width', 1.5)
          .attr('class', 'animate-pulse');

        marker
          .append('text')
          .attr('y', 3.5)
          .attr('text-anchor', 'middle')
          .attr('fill', '#ffffff')
          .attr('font-size', '8px')
          .attr('font-weight', 'bold')
          .text('!');

        // Compact Year Label above pin
        marker
          .append('text')
          .attr('y', -10)
          .attr('text-anchor', 'middle')
          .attr('fill', '#f472b6')
          .attr('font-size', '9.5px')
          .attr('font-weight', 'bold')
          .text(event.year);
      });
    }

    // -------------------------------------------------------------
    // INTERACTIVE SCRUBBER / HOVER CROSSHAIR OVERLAY
    // -------------------------------------------------------------
    const scrubberGroup = g.append('g').attr('class', 'scrubber-group').style('display', 'none');

    // Vertical cursor line
    const scrubberLine = scrubberGroup
      .append('line')
      .attr('y1', 0)
      .attr('y2', innerHeight)
      .attr('stroke', '#38bdf8')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '3, 3');

    // Scrubber focus dot
    const scrubberDot = scrubberGroup
      .append('circle')
      .attr('r', 6)
      .attr('fill', '#38bdf8')
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2.5);

    // Transparent overlay to capture mouse movement
    const bisect = d3.bisector<TsunamiTrendDataPoint, number>((d) => d.year).center;

    svg
      .append('rect')
      .attr('class', 'overlay')
      .attr('transform', `translate(${margin.left},${margin.top})`)
      .attr('width', innerWidth)
      .attr('height', innerHeight)
      .attr('fill', 'transparent')
      .style('cursor', 'crosshair')
      .on('mouseenter', () => scrubberGroup.style('display', null))
      .on('mouseleave', () => {
        scrubberGroup.style('display', 'none');
        setHoveredDataPoint(null);
      })
      .on('mousemove', (event) => {
        const [pointerX] = d3.pointer(event);
        const hoveredYear = xScale.invert(pointerX);
        const index = bisect(filteredData, hoveredYear);
        const d = filteredData[index];
        if (!d) return;

        setHoveredDataPoint(d);

        const xPos = xScale(d.year);
        const yVal = metricMode === 'runup' ? yRunupScale(d.maxRunupMeters) : yFreqScale(d.eventCount);

        scrubberLine.attr('x1', xPos).attr('x2', xPos);
        scrubberDot.attr('cx', xPos).attr('cy', yVal);
      });
  }, [filteredData, filteredLandmarks, metricMode, isExpanded, showLandmarkPins]);

  return (
    <section
      aria-label="Historical Tsunami Frequency Trends"
      className={`bg-white dark:bg-[#131f37] rounded-2xl shadow-sm border border-slate-200/90 dark:border-slate-800 p-5 sm:p-6 space-y-5 seismic-card ${className}`}
    >
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/25 shrink-0 shadow-inner">
            <Waves className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                Historical Tsunami Trends (D3 Analytics)
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider bg-cyan-100 dark:bg-cyan-950/80 text-cyan-800 dark:text-cyan-300 border border-cyan-300 dark:border-cyan-700">
                {regionProfile.oceanBasin}
              </span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Seismic Region: <strong className="text-slate-800 dark:text-slate-200">{regionProfile.regionName}</strong> • Subduction Basin Records (1900–2025)
            </p>
          </div>
        </div>

        {/* Real-Time Tsunami Event Potential Badge */}
        <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
          <div
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold shadow-xs"
            style={{
              backgroundColor: `${eventPotential.potentialColor}15`,
              borderColor: `${eventPotential.potentialColor}50`,
              color: eventPotential.potentialColor,
            }}
            title={eventPotential.summary}
          >
            <Radio className="w-3.5 h-3.5 animate-ping" />
            <span>Event Potential: {eventPotential.potential}</span>
          </div>
        </div>
      </div>

      {/* Top Telemetry Stats Grid (4 Metric Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {/* 1. Regional Tsunami Risk Level */}
        <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">
            <span>Tsunami Risk Tier</span>
            <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-1.5">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                regionProfile.riskLevel === 'Very High'
                  ? 'bg-rose-500'
                  : regionProfile.riskLevel === 'High'
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
            />
            <span>{regionProfile.riskLevel}</span>
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
            Hazard Score: {regionProfile.riskScore}/100
          </div>
        </div>

        {/* 2. Total Historical Events (1900-2025) */}
        <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">
            <span>Recorded Tsunamis</span>
            <TrendingUp className="w-3.5 h-3.5 text-cyan-500" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono text-cyan-600 dark:text-cyan-400">
            {regionProfile.totalHistoricalEvents}+ Events
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Instrumental &amp; paleotsunami data
          </div>
        </div>

        {/* 3. Highest Recorded Runup */}
        <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">
            <span>Max Historical Runup</span>
            <Waves className="w-3.5 h-3.5 text-rose-500" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono text-rose-600 dark:text-rose-400">
            {regionProfile.highestRecordedRunupMeters.toFixed(1)} m
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5" title={regionProfile.highestRunupEventName}>
            {regionProfile.highestRunupEventName}
          </div>
        </div>

        {/* 4. Average Recurrence Interval */}
        <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-3.5 border border-slate-200 dark:border-slate-800/80">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider mb-1">
            <span>Major Recurrence</span>
            <Calendar className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <div className="text-lg sm:text-xl font-black font-mono text-slate-900 dark:text-white">
            ~{regionProfile.averageMajorRecurrenceYears} Years
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            For destructive waves (&gt;2.5m)
          </div>
        </div>
      </div>

      {/* Chart Control Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-100 dark:bg-slate-900/80 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
        {/* Metric Selector Buttons */}
        <div className="flex items-center gap-1">
          <span className="font-bold text-slate-600 dark:text-slate-400 mr-1 hidden sm:inline">Metric:</span>
          <button
            onClick={() => setMetricMode('frequency')}
            className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              metricMode === 'frequency'
                ? 'bg-cyan-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            Tsunami Frequency
          </button>
          <button
            onClick={() => setMetricMode('runup')}
            className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              metricMode === 'runup'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            Max Runup (m)
          </button>
          <button
            onClick={() => setMetricMode('combined')}
            className={`px-2.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${
              metricMode === 'combined'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            Dual Combined
          </button>
        </div>

        {/* Timeframe Selector & Landmark Toggle */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          {/* Landmark pin toggle */}
          <button
            onClick={() => setShowLandmarkPins(!showLandmarkPins)}
            className={`px-2 py-1 rounded-lg font-semibold border transition cursor-pointer flex items-center gap-1 ${
              showLandmarkPins
                ? 'bg-pink-50 dark:bg-pink-950/50 text-pink-700 dark:text-pink-300 border-pink-300 dark:border-pink-800'
                : 'text-slate-500 border-transparent hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
            title="Toggle landmark catastrophe markers"
          >
            <Sparkles className="w-3 h-3" />
            <span className="hidden md:inline">Notable Events</span>
          </button>

          {/* Time range pills */}
          <div className="flex items-center bg-white dark:bg-slate-800 rounded-lg p-0.5 border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setTimeRange('all')}
              className={`px-2 py-1 rounded font-bold text-[11px] transition cursor-pointer ${
                timeRange === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              1900–2025
            </button>
            <button
              onClick={() => setTimeRange('modern')}
              className={`px-2 py-1 rounded font-bold text-[11px] transition cursor-pointer ${
                timeRange === 'modern'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              1960+
            </button>
            <button
              onClick={() => setTimeRange('recent')}
              className={`px-2 py-1 rounded font-bold text-[11px] transition cursor-pointer ${
                timeRange === 'recent'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              2000+
            </button>
          </div>

          {/* Expand height toggle */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition"
            title={isExpanded ? 'Collapse chart height' : 'Expand chart height'}
          >
            {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main D3 SVG Chart Container */}
      <div
        ref={containerRef}
        className="relative w-full bg-slate-950 rounded-2xl p-2 sm:p-4 border border-slate-800/80 shadow-inner overflow-hidden"
      >
        <svg ref={svgRef} className="w-full select-none" />

        {/* Live Hover Scrubber Info Box */}
        {hoveredDataPoint && (
          <div className="absolute top-4 right-4 bg-slate-900/90 backdrop-blur-md border border-cyan-500/40 rounded-xl p-3 shadow-2xl text-xs text-slate-200 z-10 pointer-events-none space-y-1.5 min-w-[200px] animate-in fade-in zoom-in-95 duration-100">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-1 font-bold text-cyan-300">
              <span>Decade: {hoveredDataPoint.period}</span>
              <span className="font-mono text-white text-[11px]">~{hoveredDataPoint.year}</span>
            </div>
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Total Tsunami Waves:</span>
              <span className="font-mono font-bold text-cyan-400">{hoveredDataPoint.eventCount}</span>
            </div>
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Destructive Waves (&gt;1.5m):</span>
              <span className="font-mono font-bold text-amber-400">{hoveredDataPoint.destructiveCount}</span>
            </div>
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-400">Max Runup Height:</span>
              <span className="font-mono font-bold text-rose-400">{hoveredDataPoint.maxRunupMeters} m</span>
            </div>
            {hoveredDataPoint.notableEvents && hoveredDataPoint.notableEvents.length > 0 && (
              <div className="pt-1 border-t border-slate-700/80 text-[10.5px] text-pink-300 font-semibold">
                ★ {hoveredDataPoint.notableEvents[0].name} (M{hoveredDataPoint.notableEvents[0].earthquakeMag})
              </div>
            )}
          </div>
        )}

        {/* Dynamic Legend at Bottom of Chart */}
        <div className="flex items-center justify-center flex-wrap gap-4 pt-2 border-t border-slate-800/80 text-[11px] text-slate-300">
          {(metricMode === 'frequency' || metricMode === 'combined') && (
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-1 bg-[#06b6d4] rounded-full inline-block" />
              <span>Total Recorded Events</span>
            </div>
          )}
          {(metricMode === 'frequency' || metricMode === 'combined') && (
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-0.5 border-t-2 border-dashed border-[#f59e0b] inline-block" />
              <span>Destructive Events (&gt;1.5m)</span>
            </div>
          )}
          {(metricMode === 'runup' || metricMode === 'combined') && (
            <div className="flex items-center gap-1.5">
              <span className="w-3.5 h-1 bg-[#f43f5e] rounded-full inline-block" />
              <span>Max Wave Runup Height (m)</span>
            </div>
          )}
          {showLandmarkPins && (
            <div className="flex items-center gap-1.5 text-pink-400">
              <span className="w-2 h-2 rounded-full bg-pink-500 inline-block animate-pulse" />
              <span>Notable Megathrust Tsunamis</span>
            </div>
          )}
        </div>
      </div>

      {/* Geological Summary & Primary Subduction Trench Information */}
      <div className="bg-slate-50 dark:bg-slate-900/60 rounded-xl p-4 border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Anchor className="w-4 h-4 text-blue-500" />
            <span>Tectonic &amp; Megathrust Mechanism:</span>
          </div>
          {regionProfile.primarySubductionTrench && (
            <span className="text-[11px] font-mono px-2.5 py-0.5 rounded-md bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              Trench: {regionProfile.primarySubductionTrench}
            </span>
          )}
        </div>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
          {regionProfile.geologicalSummary}
        </p>

        {/* Warning Centers Tag list */}
        <div className="flex items-center gap-2 flex-wrap pt-1 text-[11px] text-slate-500 dark:text-slate-400">
          <span className="font-semibold text-slate-700 dark:text-slate-300">Responsible Warning Centers:</span>
          {regionProfile.tsunamiWarningCenters.map((center, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-mono"
            >
              {center}
            </span>
          ))}
        </div>
      </div>

      {/* Notable Historical Landmarks Horizontal Cards Carousel */}
      {regionProfile.notableLandmarks.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-pink-500" />
              <span>Historical Catastrophic Landmarks ({regionProfile.regionName})</span>
            </h4>
            <span className="text-[11px] text-slate-500">Click card for details</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {regionProfile.notableLandmarks.map((event, idx) => (
              <div
                key={idx}
                onClick={() => setSelectedEvent(event)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  selectedEvent?.name === event.name
                    ? 'bg-pink-50 dark:bg-pink-950/40 border-pink-500 ring-2 ring-pink-400/30'
                    : 'bg-white dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="font-black text-slate-900 dark:text-white text-xs truncate">
                    {event.name}
                  </span>
                  <span className="px-1.5 py-0.2 rounded font-mono font-bold text-[10px] bg-pink-100 dark:bg-pink-950/80 text-pink-700 dark:text-pink-300 shrink-0">
                    {event.year}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-[11px] text-slate-600 dark:text-slate-400 mb-1.5">
                  <span className="font-bold text-amber-600 dark:text-amber-400">M {event.earthquakeMag.toFixed(1)}</span>
                  <span>•</span>
                  <span className="font-bold text-rose-600 dark:text-rose-400">Runup: {event.maxWaveHeightMeters}m</span>
                  <span>•</span>
                  <span>{event.cause}</span>
                </div>

                <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                  {event.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Selected Event Details Modal / Spotlight Box */}
      {selectedEvent && (
        <div className="bg-pink-950/20 border border-pink-500/40 rounded-xl p-4 space-y-2 text-xs animate-in fade-in duration-150">
          <div className="flex items-center justify-between border-b border-pink-500/30 pb-2">
            <div className="flex items-center gap-2">
              <Waves className="w-4 h-4 text-pink-400" />
              <strong className="text-sm text-pink-300 font-bold">{selectedEvent.name}</strong>
              <span className="font-mono text-slate-400">({selectedEvent.date})</span>
            </div>
            <button
              onClick={() => setSelectedEvent(null)}
              className="text-slate-400 hover:text-white px-2 py-0.5 rounded bg-slate-800/80 text-xs"
            >
              Close
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
            <div>
              <span className="text-slate-400 block">Earthquake Magnitude:</span>
              <strong className="text-amber-400 font-mono text-xs">M {selectedEvent.earthquakeMag}</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Max Wave Runup:</span>
              <strong className="text-rose-400 font-mono text-xs">{selectedEvent.maxWaveHeightMeters} meters</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Casualties / Impact:</span>
              <strong className="text-slate-200 text-xs">{selectedEvent.fatalities || 'Localized'}</strong>
            </div>
            <div>
              <span className="text-slate-400 block">Primary Trigger:</span>
              <strong className="text-cyan-400 text-xs">{selectedEvent.cause}</strong>
            </div>
          </div>
          <p className="text-slate-300 pt-1 leading-relaxed">{selectedEvent.description}</p>
        </div>
      )}
    </section>
  );
};
