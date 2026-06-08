const { Box } = require('@mui/material')

const DepartmentJobOption = ({ department, jobs, onDepartmentChange, selectedJobs }) => {
  // Handler for parent department checkbox change
  const handleDepartmentChange = () => {
    const allSelected = jobs.every(job => selectedJobs.includes(job.value))
    onDepartmentChange(department, !allSelected) // Toggle the selection of all jobs
  }

  // Handler for individual job checkbox change
  const handleJobChange = (jobValue) => {
    const isSelected = selectedJobs.includes(jobValue)
    onDepartmentChange(jobValue, !isSelected) // Toggle individual job selection
  }

  return (
    <Box className='department-job-option'>
      {/* Parent Department Checkbox */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
        <input
          type='checkbox'
          checked={jobs.every(job => selectedJobs.includes(job.value))} // Parent is checked if all children are checked
          onChange={handleDepartmentChange}
        />
        <Box
          sx={{
            fontWeight: '700',
            fontSize: '14px'
          }}
        >
          {department}
        </Box>
      </Box>

      {/* Nested Job Checkboxes */}
      <Box sx={{ pl: 4, mt: 1 }}>
        {jobs.map(job => (
          <Box key={job.value} sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <input
              type='checkbox'
              checked={selectedJobs.includes(job.value)} // Child checkbox based on selectedJobs
              onChange={() => handleJobChange(job.value)}
            />
            <Box
              sx={{
                color: '#101010',
                fontSize: '13px'
              }}
            >
              {job.label}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  )
}
export default DepartmentJobOption
