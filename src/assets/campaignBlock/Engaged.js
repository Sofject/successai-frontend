export const Engaged = () => {
  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      width={36}
      height={36}
      viewBox='0 0 24 24'
      fill='white'
      className='icon icon-tabler icon-tabler-engaged-dynamic'
    >
      <rect width='24' height='24' rx='12' fill='#E0F2FF' />

      <g transform='translate(6, 4)' fill='#2196F3'>
        {/* Lightning bolt */}
        <path d='M6 0 L2 8 L5 8 L3 16 L9 6 L6 6 L6 0 Z' />

        {/* Energy circles */}
        <circle cx='1' cy='4' r='1' fill='#FFD700' opacity='0.8' />
        <circle cx='11' cy='6' r='0.8' fill='#FFD700' opacity='0.8' />
        <circle cx='2' cy='12' r='0.6' fill='#FFD700' opacity='0.8' />
        <circle cx='10' cy='10' r='0.7' fill='#FFD700' opacity='0.8' />
      </g>
    </svg>
  )
}
