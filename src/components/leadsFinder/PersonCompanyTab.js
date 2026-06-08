import React, { useState } from 'react'
import {
  Box,
  Avatar,
  Typography,
  Tooltip,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails
  // CircularProgress
} from '@mui/material'
import InfoIcon from '@mui/icons-material/Info'
import { LFVerifiedBadge } from 'src/assets/leadFinder/LFVerifiedBadge'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import { LFWeb } from 'src/assets/leadFinder/LFWeb'
import { maskEmail } from 'src/utils/util'
import SearchIcon from '@mui/icons-material/Search'
import { Send } from '@icons/send'

export const PersonCompanyTab = ({
  user,
  activeTab,
  companiesTab,
  handleAddToCampaignClick,
  isConfirmingLeads,
  handleEmployeesSearchClick,
  shouldUnmask
}) => {
  const [isContactInfoOpen, setIsContactInfoOpen] = useState(true)
  const [isPrincipalInfoOpen, setIsPrincipalInfoOpen] = useState(true)

  const getPhoneNumber = (phone) => {
    return phone?.raw_number || phone?.sanitized_number || 'N/A'
  }


  return (
    <>
      {companiesTab
        ? (
          <Box mt={2}>
            <Box sx={{ padding: { xs: '0 16px', md: '0 20px' } }}>
              <Box
                display='flex'
                alignItems={{ xs: 'flex-start', md: 'center' }}
                flexDirection={{ xs: 'column', md: 'row' }}
                mb={2}
              >
                <Box display='flex' alignItems='center' width='100%'>
                  <Avatar
                    src={user?.logo_url || 'https://avatar.iran.liara.run/public/boy?username=Ash'}
                    alt='User'
                    sx={{ width: 50, height: 50, mr: 2 }}
                  />
                  <Box sx={{ flex: 1 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 2
                      }}
                    >
                      <Typography variant='h6' sx={{ fontWeight: '700' }}>
                        {user.name}
                      </Typography>
                    </Box>
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      display='flex'
                      alignItems='center'
                      sx={{ wordBreak: 'break-all' }}
                    >
                      {user?.website_url}
                    </Typography>
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      display='flex'
                      alignItems='center'
                      sx={{
                        color: '#8181B0',
                        fontWeight: '500'
                      }}
                    >
                      {user?.industry}
                    </Typography>
                  </Box>
                </Box>
                {/* Search Employees Button */}
                <Box display='flex' alignItems='flex-start' mt={{ xs: 2, md: 0 }} width={{ xs: '100%', md: 'auto' }}>
                  <Tooltip title='Search Employees within Our Database'>
                    <Button
                      variant='contained'
                      onClick={() => handleEmployeesSearchClick({
                        row: {
                          primary_domain: user?.website_url,
                          name: user?.name
                        }
                      })}
                      startIcon={<SearchIcon />}
                      sx={{
                        p: '10px 10px 10px 14px',
                        gap: '6px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        textWrap: 'nowrap',
                        width: { xs: '100%', md: 'auto' }
                      }}
                    >
                      Search Employees
                    </Button>

                  </Tooltip>
                </Box>
              </Box>
            </Box>
            <Accordion
              expanded={isPrincipalInfoOpen}
              onChange={() => setIsPrincipalInfoOpen(!isPrincipalInfoOpen)}
              sx={{
                boxShadow: 'none',
                '&:before': { display: 'none' }
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: '#101010' }} />}
                sx={{
                  background: '#F2F4F6',
                  padding: '5px 20px',
                  minHeight: 'auto',
                  '& .MuiAccordionSummary-content': {
                    margin: '8px 0'
                  }
                }}
              >
                <Typography variant='subtitle1' fontWeight='bold'>
                  Company Informations
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ mt: 1, pl: 2 }}>
                <Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Typography
                      variant='body2'
                      sx={{
                        marginBottom: '5px'
                      }}
                    >
                      <strong>Company Name</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        component='span'
                        sx={{
                          display: 'inline-block',
                          backgroundColor: '#E7F0FF',
                          color: '#3F50F8',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          maxWidth: 'fit-content',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {user?.name}
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Typography
                      variant='body2'
                      sx={{
                        marginBottom: '5px'
                      }}
                    >
                      <strong>Website</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        component='span'
                        sx={{
                          display: 'inline-block',
                          backgroundColor: '#E7F0FF',
                          color: '#3F50F8',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          maxWidth: '100%',
                          wordBreak: 'break-all',
                          whiteSpace: 'normal'
                        }}
                      >
                        {user?.website_url}
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Typography
                      variant='body2'
                      sx={{
                        marginBottom: '5px'
                      }}
                    >
                      <strong>LinkedIn Url</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        component='span'
                        sx={{
                          display: 'inline-block',
                          backgroundColor: '#E7F0FF',
                          color: '#3F50F8',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          maxWidth: '100%',
                          wordBreak: 'break-all',
                          whiteSpace: 'normal'
                        }}
                      >
                        {user?.linkedin_url}
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Typography
                      variant='body2'
                      sx={{
                        marginBottom: '5px'
                      }}
                    >
                      <strong>Company Location</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        component='span'
                        sx={{
                          display: 'inline-block',
                          backgroundColor: '#E7F0FF',
                          color: '#3F50F8',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          maxWidth: 'fit-content',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {`${user?.city}, ${user?.country}`}
                      </Typography>
                    </Box>
                  </Box>

                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Typography
                      variant='body2'
                      sx={{
                        marginBottom: '5px'
                      }}
                    >
                      <strong>LinkedIn Url</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        component='span'
                        sx={{
                          display: 'inline-block',
                          backgroundColor: '#E7F0FF',
                          color: '#3F50F8',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          maxWidth: '100%',
                          wordBreak: 'break-all',
                          whiteSpace: 'normal'
                        }}
                      >
                        {user?.industry}
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, marginBottom: '5px' }}>
                      <Typography variant='body2'>
                        <strong>Employee Count</strong>
                      </Typography>
                      <Tooltip
                        title='The Employee Count reflects an estimated range of people at the company, and does not indicate the number of records in our database.'
                        arrow
                      >
                        <InfoIcon
                          fontSize='small'
                          sx={{ color: '#8181B0', cursor: 'pointer' }}
                        />
                      </Tooltip>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography
                        component='span'
                        sx={{
                          display: 'inline-block',
                          backgroundColor: '#E7F0FF',
                          color: '#3F50F8',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          maxWidth: 'fit-content',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {user?.estimated_num_employees}
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Typography
                      variant='body2'
                      sx={{
                        marginBottom: '5px'
                      }}
                    >
                      <strong>Company Keywords</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      {user?.keywords?.map((keyword, index) => (
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: 'fit-content',
                            whiteSpace: 'nowrap'
                          }}
                          key={index}
                        >
                          {keyword || 'N/A'}
                        </Typography>
                      ))}
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Typography
                      variant='body2'
                      sx={{
                        marginBottom: '5px'
                      }}
                    >
                      <strong>Funding</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      <Typography
                        component='span'
                        sx={{
                          display: 'inline-block',
                          backgroundColor: '#E7F0FF',
                          color: '#3F50F8',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          maxWidth: 'fit-content',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {user?.total_funding}
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Typography
                      variant='body2'
                      sx={{
                        marginBottom: '5px'
                      }}
                    >
                      <strong>Technologies</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      {user?.technology_names?.map((tech, index) => (
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: 'fit-content'
                          }}
                          key={index}
                        >
                          {tech}
                        </Typography>
                      ))}
                    </Box>
                  </Box>
                </Box>
              </AccordionDetails>
            </Accordion>
          </Box>
          )
        : (
          <Box mt={2}>
            <Box sx={{ padding: { xs: '0 16px', md: '0 20px' } }}>
              <Box display='flex' alignItems='center' mb={2}>
                <Avatar
                  src={
                  activeTab === 'company'
                    ? user?.organization?.logo_url
                    : user.photo_url || 'https://avatar.iran.liara.run/public/boy?username=Ash'
                }
                  alt='User'
                  sx={{ width: 50, height: 50, mr: 2 }}
                />
                <Box>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                      flexWrap: 'wrap'
                    }}
                  >
                    <Typography variant='h6' sx={{ fontWeight: '700' }}>
                      {activeTab === 'company' ? user?.organization?.name : user.name}
                    </Typography>
                    {activeTab === 'person' && user.email_status === 'verified' && (
                      <LFVerifiedBadge />
                    )}
                  </Box>
                  {activeTab === 'company' && (
                    <Typography
                      variant='body2'
                      color='text.secondary'
                      display='flex'
                      alignItems='center'
                      sx={{ wordBreak: 'break-all' }}
                    >
                      {user?.organization?.website_url}
                    </Typography>
                  )}
                  <Typography
                    variant='body2'
                    color='text.secondary'
                    display='flex'
                    alignItems='center'
                    sx={{
                      color: '#8181B0',
                      fontWeight: '500'
                    }}
                  >
                    {activeTab === 'company' ? user?.organization?.industry : user.title}
                  </Typography>
                </Box>
              </Box>
              {activeTab === 'person' && (
                <Box display='flex' alignItems='center' mb={2}>
                  <Tooltip title='Add to Campaign'>
                    <Button
                      variant='contained'
                      sx={{
                        p: '10px 10px 10px 14px',
                        gap: '6px',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        textWrap: 'nowrap',
                        width: { xs: '100%', md: 'auto' }
                      }}
                      onClick={handleAddToCampaignClick}
                    >
                      <Send
                        sx={{
                          height: '16px',
                          width: '16px',
                          stroke: '#fff'
                        }}
                      />
                      <Typography
                        sx={{
                          fontSize: '14px',
                          fontWeight: 600,
                          lineHeight: '17.64px',
                          letterSpacing: '0em',
                          color: '#fff'
                        }}
                      >
                        Add to Campaign
                      </Typography>
                    </Button>
                  </Tooltip>
                </Box>
              )}
            </Box>
            {activeTab === 'person' && (
              <Accordion
                expanded={isContactInfoOpen}
                onChange={() => setIsContactInfoOpen(!isContactInfoOpen)}
                sx={{
                  boxShadow: 'none',
                  '&:before': { display: 'none' },
                  borderBottom: '1px solid #E4E4E5'
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon sx={{ color: '#101010' }} />}
                  sx={{
                    background: '#F2F4F6',
                    padding: '5px 20px',
                    minHeight: 'auto',
                    '& .MuiAccordionSummary-content': {
                      margin: '8px 0'
                    }
                  }}
                >
                  <Typography variant='subtitle1' fontWeight='bold'>
                    Contact Information
                  </Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ mt: 1, pl: 2 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Typography
                      variant='body2'
                      sx={{
                        marginBottom: '5px'
                      }}
                    >
                      <strong>Email</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        component='span'
                        sx={{
                          display: 'inline-block',
                          backgroundColor: '#E7F0FF',
                          color: '#3F50F8',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          maxWidth: 'fit-content',
                          whiteSpace: 'nowrap'
                        }}
                        aria-label={`Email: ${user.email || 'Not available'}`}
                      >
                        {user.email ? (shouldUnmask ? user.email : maskEmail(user.email)) : '****@****.com'}
                      </Typography>
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Typography
                      variant='body2'
                      sx={{
                        marginBottom: '5px'
                      }}
                    >
                      <strong>Phone Number</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                      {user?.phone_numbers && user.phone_numbers.length > 0
                        ? (
                            user.phone_numbers.map((phone, index) => (
                              <Typography
                                component='span'
                                sx={{
                                  display: 'inline-block',
                                  backgroundColor: '#E7F0FF',
                                  color: '#3F50F8',
                                  borderRadius: '4px',
                                  padding: '2px 8px',
                                  maxWidth: 'fit-content',
                                  whiteSpace: 'nowrap',
                                  userSelect: 'none'
                                }}
                                key={index}
                                aria-label={`Call ${getPhoneNumber(phone)}`}
                              >
                                {getPhoneNumber(phone)}
                              </Typography>
                            ))
                          )
                        : (
                          <Typography
                            component='span'
                            sx={{
                              display: 'inline-block',
                              backgroundColor: '#E7F0FF',
                              color: '#3F50F8',
                              borderRadius: '4px',
                              padding: '2px 8px',
                              maxWidth: 'fit-content',
                              whiteSpace: 'nowrap'
                            }}
                          >
                            N/A
                          </Typography>
                          )}
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      marginBottom: '12px'
                    }}
                  >
                    <Typography
                      variant='body2'
                      sx={{
                        marginBottom: '5px'
                      }}
                    >
                      <strong>LinkedIn Url</strong>
                    </Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography
                        component='span'
                        sx={{
                          display: 'inline-block',
                          backgroundColor: '#E7F0FF',
                          color: '#3F50F8',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          maxWidth: '100%',
                          whiteSpace: 'normal',
                          wordBreak: 'break-all'
                        }}
                      >
                        {user.linkedin_url}
                      </Typography>
                      <a
                        sx={{ color: '#3F50F8', cursor: 'pointer' }}
                        onClick={() => window.open(user.linkedin_url, '_blank')}
                      >
                        <LFWeb />
                      </a>
                    </Box>
                  </Box>
                </AccordionDetails>
              </Accordion>
            )}
            <Accordion
              expanded={isPrincipalInfoOpen}
              onChange={() => setIsPrincipalInfoOpen(!isPrincipalInfoOpen)}
              sx={{
                boxShadow: 'none',
                '&:before': { display: 'none' }
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon sx={{ color: '#101010' }} />}
                sx={{
                  background: '#F2F4F6',
                  padding: '5px 20px',
                  minHeight: 'auto',
                  '& .MuiAccordionSummary-content': {
                    margin: '8px 0'
                  }
                }}
              >
                <Typography variant='subtitle1' fontWeight='bold'>
                  {activeTab === 'company' ? 'Company Informations' : 'Additional Details'}
                </Typography>
              </AccordionSummary>
              <AccordionDetails sx={{ mt: 1, pl: 2 }}>
                {activeTab === 'person' && (
                  <Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Company Name</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: 'fit-content',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {user?.organization?.name}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Expertise</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: 'fit-content',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {user?.seniority}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Languages</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        {user?.languages?.map((language, index) => (
                          <Typography
                            component='span'
                            sx={{
                              display: 'inline-block',
                              backgroundColor: '#E7F0FF',
                              color: '#3F50F8',
                              borderRadius: '4px',
                              padding: '2px 8px',
                              maxWidth: 'fit-content',
                              whiteSpace: 'nowrap'
                            }}
                            key={index}
                          >
                            {language || 'N/A'}
                          </Typography>
                        ))}
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Summary</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: '100%'
                          }}
                        >
                          {user?.headline}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Location</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: 'fit-content',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {[user?.city, user?.country].filter(Boolean).join(', ')}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px',
                        width: 'max-content',
                        maxWidth: '100%',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Education</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        {user?.education?.map((edu, index) => (
                          <Typography
                            component='span'
                            sx={{
                              display: 'inline-block',
                              backgroundColor: '#E7F0FF',
                              color: '#3F50F8',
                              borderRadius: '4px',
                              padding: '2px 8px',
                              whiteSpace: 'pre-wrap'
                            }}
                            key={index}
                          >
                            {edu.specialization || 'N/A'}
                          </Typography>
                        ))}
                      </Box>
                    </Box>
                    {user?.employment_history && (
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          marginBottom: '12px',
                          width: 'max-content',
                          maxWidth: '100%',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis'
                        }}
                      >
                        <Typography
                          variant='body2'
                          sx={{
                            marginBottom: '5px'
                          }}
                        >
                          <strong>Employment history</strong>
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                          {user?.employment_history?.map((emp, index) => (
                            <Typography
                              component='span'
                              sx={{
                                display: 'flex',
                                backgroundColor: '#E7F0FF',
                                color: '#3F50F8',
                                borderRadius: '4px',
                                padding: '2px 8px',
                                whiteSpace: 'nowrap'
                              }}
                              key={index}
                            >
                              {emp.title || 'N/A'}
                            </Typography>
                          ))}
                        </Box>
                      </Box>
                    )}
                  </Box>
                )}
                {activeTab === 'company' && (
                  <Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Company Name</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: 'fit-content',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {user?.organization?.name}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Website</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: '100%',
                            wordBreak: 'break-all',
                            whiteSpace: 'normal'
                          }}
                        >
                          {user?.organization?.website_url}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>LinkedIn Url</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: '100%',
                            wordBreak: 'break-all',
                            whiteSpace: 'normal'
                          }}
                        >
                          {user?.organization?.linkedin_url}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Company Location</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: 'fit-content',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {`${user?.organization?.city}, ${user?.organization?.country}`}
                        </Typography>
                      </Box>
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Industry</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: 'fit-content',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {user?.organization?.industry}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, marginBottom: '5px' }}>
                        <Typography variant='body2'>
                          <strong>Employee Count</strong>
                        </Typography>
                        <Tooltip
                          title='The Employee Count reflects an estimated range of people at the company, and does not indicate the number of records in our database.'
                          arrow
                        >
                          <InfoIcon
                            fontSize='small'
                            sx={{ color: '#8181B0', cursor: 'pointer' }}
                          />
                        </Tooltip>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: 'fit-content',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {user?.organization?.estimated_num_employees}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Company Keywords</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        {user?.organization?.keywords?.map((keyword, index) => (
                          <Typography
                            component='span'
                            sx={{
                              display: 'inline-block',
                              backgroundColor: '#E7F0FF',
                              color: '#3F50F8',
                              borderRadius: '4px',
                              padding: '2px 8px',
                              maxWidth: 'fit-content',
                              whiteSpace: 'nowrap'
                            }}
                            key={index}
                          >
                            {keyword || 'N/A'}
                          </Typography>
                        ))}
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Funding</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        <Typography
                          component='span'
                          sx={{
                            display: 'inline-block',
                            backgroundColor: '#E7F0FF',
                            color: '#3F50F8',
                            borderRadius: '4px',
                            padding: '2px 8px',
                            maxWidth: 'fit-content',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          {user?.organization?.total_funding}
                        </Typography>
                      </Box>
                    </Box>
                    <Box
                      sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        marginBottom: '12px'
                      }}
                    >
                      <Typography
                        variant='body2'
                        sx={{
                          marginBottom: '5px'
                        }}
                      >
                        <strong>Technologies</strong>
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
                        {user?.organization?.technology_names?.map((tech, index) => (
                          <Typography
                            component='span'
                            sx={{
                              display: 'inline-block',
                              backgroundColor: '#E7F0FF',
                              color: '#3F50F8',
                              borderRadius: '4px',
                              padding: '2px 8px',
                              maxWidth: 'fit-content'
                            }}
                            key={index}
                          >
                            {tech}
                          </Typography>
                        ))}
                      </Box>
                    </Box>
                  </Box>
                )}
              </AccordionDetails>
            </Accordion>
          </Box>
          )}
    </>
  )
}
