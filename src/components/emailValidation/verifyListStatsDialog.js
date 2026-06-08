import React from 'react'
import { Dialog, DialogTitle, DialogContent, Box, Typography, IconButton } from '@mui/material'
import Chart from 'react-apexcharts'
import CloseIcon from '@mui/icons-material/Close'

const StatusPieChart = ({ data }) => {
  const chartData = {
    series: [
      data.deliverable || 0,
      data.risky || 0,
      data.undeliverable || 0,
      data.unknown || 0
    ],
    options: {
      chart: {
        type: 'donut'
      },
      labels: ['Deliverable', 'Risky', 'Undeliverable', 'Unknown'],
      colors: ['#10B981', '#F59E0B', '#EF4444', '#9CA3AF'],
      legend: {
        show: false
      },
      dataLabels: {
        enabled: false
      },
      plotOptions: {
        pie: {
          donut: {
            size: '65%'
          }
        }
      }
    }
  }

  return (
    <Chart
      options={chartData.options}
      series={chartData.series}
      type='donut'
      height={250}
    />
  )
}




const VerifyListStatsDialog = ({ open, onClose, stats }) => {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth='sm'
      fullWidth
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1 }}>
        <Typography>Verification Statistics</Typography>
        <IconButton>
          <CloseIcon onClick={onClose} />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ mb: 4, padding: 2, border: '1px solid #EDEDED', borderRadius: '8px' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-around', mb: 2 }}>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Box component='span' sx={{ color: '#10B981', fontWeight: 'bold' }}>
                {stats?.deliverable || 0}
              </Box>
              <Box sx={{ color: 'text.secondary' }}>deliverable</Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Box component='span' sx={{ color: '#F59E0B', fontWeight: 'bold' }}>
                {stats?.risky || 0}
              </Box>
              <Box sx={{ color: 'text.secondary' }}>risky</Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Box component='span' sx={{ color: '#EF4444', fontWeight: 'bold' }}>
                {stats?.undeliverable || 0}
              </Box>
              <Box sx={{ color: 'text.secondary' }}>undeliverable</Box>
            </Box>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <Box component='span' sx={{ color: '#9CA3AF', fontWeight: 'bold' }}>
                {stats?.unknown || 0}
              </Box>
              <Box sx={{ color: 'text.secondary' }}>unknown</Box>
            </Box>
          </Box>
          <StatusPieChart data={stats || {}} />
        </Box>

        {/* <Box sx={{ mt: 4, border: '1px solid #EDEDED', borderRadius: '8px' }}>
          <Box sx={{ m: 1 }}>Toxicity Check</Box>
          <ToxicityScoreChart stats={stats} />
        </Box> */}
      </DialogContent>
    </Dialog>
  )
}

export default VerifyListStatsDialog
