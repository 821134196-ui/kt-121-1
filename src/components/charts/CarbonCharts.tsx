import ReactECharts from 'echarts-for-react';
import type { EChartsOption } from 'echarts';

interface TrendChartProps {
  data: { period: string; value: number }[];
}

export function TrendChart({ data }: TrendChartProps) {
  const option: EChartsOption = {
    grid: { left: 40, right: 20, top: 20, bottom: 30 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#0F4C3A',
      textStyle: { color: '#fff', fontSize: 12 },
      borderWidth: 0,
      formatter: (params: unknown) => {
        const p = (params as Array<{ name: string; value: number }>)[0];
        return `${p.name}<br/>${(p.value / 1000).toFixed(2)} t CO₂e`;
      },
    },
    xAxis: {
      type: 'category',
      data: data.map((d) => d.period),
      axisLine: { lineStyle: { color: '#F0E9DC' } },
      axisLabel: { color: '#3A4A42', fontSize: 11 },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: {
        color: '#3A4A42',
        fontSize: 11,
        formatter: (v: number) => `${(v / 1000).toFixed(0)} t`,
      },
      splitLine: { lineStyle: { color: '#F0E9DC', type: 'dashed' } },
    },
    series: [
      {
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 8,
        data: data.map((d) => d.value),
        lineStyle: { color: '#1B7A5B', width: 3 },
        itemStyle: { color: '#1B7A5B', borderColor: '#fff', borderWidth: 2 },
        areaStyle: {
          color: {
            type: 'linear',
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: 'rgba(27,122,91,0.25)' },
              { offset: 1, color: 'rgba(27,122,91,0.02)' },
            ],
          },
        },
      },
    ],
  };
  return <ReactECharts option={option} style={{ height: 280 }} />;
}

interface ScopePieProps {
  data: { scope: string; value: number; color: string }[];
}

export function ScopePieChart({ data }: ScopePieProps) {
  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      backgroundColor: '#0F4C3A',
      textStyle: { color: '#fff', fontSize: 12 },
      borderWidth: 0,
      formatter: '{b}: {c} t CO₂e ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      itemWidth: 12,
      itemHeight: 12,
      textStyle: { color: '#3A4A42', fontSize: 12 },
      formatter: (name: string) => name,
    },
    series: [
      {
        type: 'pie',
        radius: ['55%', '75%'],
        center: ['38%', '50%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
        label: { show: false },
        labelLine: { show: false },
        data: data.map((d) => ({
          name: d.scope,
          value: Number((d.value / 1000).toFixed(2)),
          itemStyle: { color: d.color },
        })),
      },
    ],
  };
  return <ReactECharts option={option} style={{ height: 260 }} />;
}

interface BarChartProps {
  categories: string[];
  values: number[];
  colors?: string[];
  unit?: string;
}

export function CategoryBarChart({ categories, values, colors, unit = 't CO₂e' }: BarChartProps) {
  const option: EChartsOption = {
    grid: { left: 50, right: 20, top: 20, bottom: 60 },
    tooltip: {
      trigger: 'axis',
      backgroundColor: '#0F4C3A',
      textStyle: { color: '#fff', fontSize: 12 },
      borderWidth: 0,
      axisPointer: { type: 'shadow', shadowStyle: { color: 'rgba(15,76,58,0.05)' } },
      formatter: (params: unknown) => {
        const p = (params as Array<{ name: string; value: number }>)[0];
        return `${p.name}<br/>${p.value.toFixed(2)} ${unit}`;
      },
    },
    xAxis: {
      type: 'category',
      data: categories,
      axisLine: { lineStyle: { color: '#F0E9DC' } },
      axisLabel: { color: '#3A4A42', fontSize: 11, rotate: 30 },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLine: { show: false },
      axisLabel: { color: '#3A4A42', fontSize: 11 },
      splitLine: { lineStyle: { color: '#F0E9DC', type: 'dashed' } },
    },
    series: [
      {
        type: 'bar',
        barWidth: 28,
        data: values.map((v, i) => ({
          value: Number(v.toFixed(2)),
          itemStyle: {
            color: colors ? colors[i % colors.length] : '#1B7A5B',
            borderRadius: [4, 4, 0, 0],
          },
        })),
      },
    ],
  };
  return <ReactECharts option={option} style={{ height: 280 }} />;
}

interface TargetGaugeProps {
  value: number;
  max: number;
  label: string;
}

export function TargetGauge({ value, max, label }: TargetGaugeProps) {
  const percent = Math.min(100, (value / max) * 100);
  const option: EChartsOption = {
    series: [
      {
        type: 'gauge',
        startAngle: 200,
        endAngle: -20,
        min: 0,
        max: 100,
        radius: '90%',
        progress: { show: true, width: 14, itemStyle: { color: '#1B7A5B' } },
        axisLine: { lineStyle: { width: 14, color: [[1, '#DEEDE5']] } },
        pointer: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        anchor: { show: false },
        title: { offsetCenter: [0, '30%'], fontSize: 12, color: '#3A4A42' },
        detail: {
          valueAnimation: true,
          offsetCenter: [0, 0],
          fontSize: 32,
          fontWeight: 600,
          color: '#0F4C3A',
          fontFamily: '"Cormorant Garamond", serif',
          formatter: `${percent.toFixed(0)}%`,
        },
        data: [{ value: percent, name: label }],
      },
    ],
  };
  return <ReactECharts option={option} style={{ height: 180 }} />;
}
