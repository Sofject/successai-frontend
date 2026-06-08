import React, { useState, createContext } from 'react'
import { Box, Stack, Typography, useMediaQuery } from '@mui/material'

import PropTypes from 'prop-types'
import 'react-quill/dist/quill.snow.css'
import { useGetMeAndWorkspaceQuery } from 'src/services/user-service.js'
import MainFilters from 'src/components/inboxHubV2/MainFilters.js'
import CreateAnEmail from 'src/components/inboxHubV2/CreateAnEmail.js'
import EmailList from 'src/components/inboxHubV2/EmailList'
import { useSelector } from 'react-redux'
import EmailContent from 'src/components/inboxHubV2/EmailContent'
import HeaderWithPopoverUpdated from 'src/components/HeaderWithPopoverUpdated'
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew'

function TabPanel (props) {
  const { children, value, index, ...other } = props

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`vertical-tabpanel-${index}`}
      aria-labelledby={`vertical-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ pl: { xs: 0, md: 3 } }}>
          <Typography sx={{ border: '1px solid #E4E4E5', borderRadius: '12px' }}>
            {children}
          </Typography>
        </Box>
      )}
    </div>
  )
}

TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired
}

function CustomTabPanel (props) {
  const { children, value, index, ...other } = props

  return (
    <div
      role='tabpanel'
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && (
        <Box sx={{ width: '100%' }}>
          <Typography>{children}</Typography>
        </Box>
      )}
    </div>
  )
}

CustomTabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired
}

export const InboxHubContext = createContext()
export const EmailListingContext = createContext()

const Page = () => {
  const { data } = useGetMeAndWorkspaceQuery()
  const isMobile = useMediaQuery('(max-width:768px)')
  const is4K = useMediaQuery('(min-width: 2000px)')
  const workspace = useSelector((state) => state.workspace)

  const [selectedMainFilter, setSelectedMainFilter] = useState('inbox')
  const [selectedCampaignId, setSelectedCampaignId] = useState(null)
  const [selectedStatusLabelId, setSelectedStatusLabelId] = useState(null)
  const [allChecked, setAllChecked] = useState(false)
  const [markedEmailIds, setmarkedEmailIds] = useState([])
  const [markedEmails, setmarkedEmails] = useState([])

  const [currentlyOpenedEmail, setCurrentlyOpenedEmail] = useState(null)
  const [currentlyOpenedLinkedInChat, setCurrentlyOpenedLinkedInChat] = useState(null)
  const [totalInbox, setTotalInbox] = useState(null)
  const [totalUnread, setTotalUnread] = useState(null)
  const [totalSent, setTotalSent] = useState(null)
  const [createAnEmailOpen, setCreateAnEmailOpen] = useState(false)
  const [currentPopUpOpened, setCurrentPopUpOpened] = useState('')
  const [currentBulkDialogOpened, setCurrentBulkDialogOpened] = useState('')
  const [isViewingLinkedInChats, setIsViewingLinkedInChats] = useState(false)
  const [getCampaignEmailPayload, setGetCampaignEmailPayload] = useState({
    offset: 0,
    perPage: 20,
    workspaceId: workspace?._id,
    campaignId: null,
    label: null,
    unread: false
  })
  const [mailReplies, setMailReplies] = useState([])
  const [searchEmailValue, setSearchEmailValue] = useState('')
  return (
    <InboxHubContext.Provider
      value={{
        selectedMainFilter,
        setSelectedMainFilter,
        selectedCampaignId,
        setSelectedCampaignId,
        selectedStatusLabelId,
        setSelectedStatusLabelId,
        allChecked,
        setAllChecked,
        markedEmailIds,
        setmarkedEmailIds,
        markedEmails,
        setmarkedEmails,
        currentlyOpenedEmail,
        setCurrentlyOpenedEmail,
        totalInbox,
        setTotalInbox,
        totalUnread,
        setTotalUnread,
        totalSent,
        setTotalSent,
        createAnEmailOpen,
        setCreateAnEmailOpen,
        currentPopUpOpened,
        setCurrentPopUpOpened,
        currentBulkDialogOpened,
        setCurrentBulkDialogOpened,
        isViewingLinkedInChats,
        setIsViewingLinkedInChats,
        currentlyOpenedLinkedInChat,
        setCurrentlyOpenedLinkedInChat,
        isMobile,
        setMailReplies,
        mailReplies
      }}
    >
      <EmailListingContext.Provider
        value={{
          getCampaignEmailPayload,
          setGetCampaignEmailPayload,
          searchEmailValue,
          setSearchEmailValue
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'flex-start',
            width: '100%',
            height: '100%',
            overflowY: 'hidden',
            position: 'relative'
          }}
        >
          <Box
            sx={{
              width: '96%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-start',
              alignItems: 'center'
            }}
          >
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexDirection: 'row',
                pb: 2
              }}
            >
              {
                (currentlyOpenedEmail || currentlyOpenedLinkedInChat) && isMobile
                  ? (
                    <Stack
                      direction='row' onClick={() => { setCurrentlyOpenedEmail(); setCurrentlyOpenedLinkedInChat(null) }}
                      sx={{
                        display: 'flex',
                        alignItems: 'center'
                      }}
                    >
                      <ArrowBackIosNewIcon fontSize='5px' />
                      <Typography fontWeight={600} fontSize={14}>
                        Back To Inbox
                      </Typography>
                    </Stack>
                    )
                  : (
                    <HeaderWithPopoverUpdated
                      title='InboxHub'
                      onWorkspaceChange={() => { }}
                      selectedTimeline={data?.workspace}
                    />
                    )
              }
              {workspace?.enterprise && !workspace?.analytics?.uiForUnibox && (
                <Typography
                  sx={{
                    fontSize: '15px',
                    fontWeight: 700,
                    lineHeight: '16.38px',
                    color: '#0071f6',
                    mt: 3
                  }}
                >
                  Purchase the InboxHub UI Plan to manage your inboxHub process effectively.
                </Typography>
              )}
            </Box>

            <Box sx={{
              height: '100%',
              overflowY: 'scroll',
              width: '100%',
              '&::-webkit-scrollbar': {
                display: 'none'
              }
            }}
            >
              {workspace._id &&
              ((workspace?.analytics?.uiForUnibox && workspace?.enterprise) ||
                !workspace?.enterprise) && (
                  <Box sx={{ display: 'flex', gap: 2, width: '100%', height: { xs: '100%', md: '100%' } }}>
                    {
                    isMobile
                      ? (
                        <Box
                          sx={{
                            display: (currentlyOpenedEmail || currentlyOpenedLinkedInChat) ? 'none' : 'flex',
                            gap: 1,
                            flexDirection: 'column',
                            height: '100%',
                            width: is4K ? '20%' : { xs: '100%', md: '40%' }
                          }}
                        >
                          <MainFilters />
                          <EmailList />
                        </Box>
                        )
                      : (
                        <Box
                          sx={{
                            display: 'flex',
                            gap: 1,
                            flexDirection: 'column',
                            height: '100%',
                            width: is4K ? '20%' : { xs: '100%', md: '35%' }
                          }}
                        >
                          <MainFilters />
                          <EmailList />
                        </Box>
                        )
                  }
                    {
                    isMobile
                      ? (
                          (currentlyOpenedEmail || currentlyOpenedLinkedInChat) &&
                            <Box
                              sx={{
                                height: '100%',
                                width: '100%'
                              }}
                            >
                              <EmailContent email={currentlyOpenedEmail} />
                            </Box>
                        )
                      : (
                          (
                            <Box
                              sx={{
                                height: '100%',
                                width: is4K ? '80%' : { xs: '100%', md: '65%' }
                              }}
                            >
                              <EmailContent email={currentlyOpenedEmail} />
                            </Box>
                          )
                        )
                  }
                  </Box>
              )}
              {createAnEmailOpen && <CreateAnEmail setCreateAnEmailOpen={setCreateAnEmailOpen} />}
            </Box>
          </Box>
        </Box>
      </EmailListingContext.Provider>
    </InboxHubContext.Provider>
  )
}

export default Page
