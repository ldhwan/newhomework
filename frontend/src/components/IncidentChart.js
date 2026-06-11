import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const IncidentChart = ({ data = [] }) => {
  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
        차트 데이터가 없습니다.
      </div>
    );
  }

  const typeLabels = {
    hacking: '해킹',
    malware: '악성코드',
    breach: '개인정보유출',
    ddos: 'DDoS',
    other: '기타'
  };

  const typeColors = {
    hacking: '#ff6b6b',
    malware: '#ee5a6f',
    breach: '#ff922b',
    ddos: '#4c6ef5',
    other: '#748093'
  };

  const chartData = {
    labels: data.map(item => typeLabels[item.type] || item.type),
    datasets: [
      {
        label: '사건 건수',
        data: data.map(item => item.count),
        backgroundColor: data.map(item => typeColors[item.type] || '#999'),
        borderColor: data.map(item => typeColors[item.type] || '#999'),
        borderWidth: 1
      }
    ]
  };

  const options = {
    indexAxis: 'y',
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      title: {
        display: false
      }
    },
    scales: {
      x: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  return (
    <div style={{ padding: '20px', backgroundColor: '#fff', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
      <h3 style={{ margin: '0 0 20px 0', fontSize: '18px', fontWeight: 'bold' }}>
        📈 사고 유형별 현황
      </h3>
      <Bar data={chartData} options={options} height={250} />
    </div>
  );
};

export default IncidentChart;
