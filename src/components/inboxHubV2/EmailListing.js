import { Avatar, Box, Checkbox, Typography, CircularProgress, Divider, Button } from '@mui/material'
import moment from 'moment'
import { React, useEffect, useState, useContext, useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  useGetSentEmailsMutation,
  useOpenedEmailMutation,
  useFetchCampaignEmailsQuery,
  useLazyFetchLinkedInChatsQuery,
  setActualTotalCount
} from 'src/services/unibox-service'
import NoDataAndWaitingWrapper from './NoDataAndWaitingWrapper'
import { InboxHubContext, EmailListingContext } from 'src/pages/InboxHub'
import toast from 'react-hot-toast'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'
import { renderIcon } from './RenderWithLabelIcon'
import { SBEmail } from 'src/assets/sidebar/SBEmail'

const EmailListing = () => {
  const workspace = useSelector((state) => state.workspace)
  const {
    selectedCampaignId,
    selectedStatusLabelId,
    selectedMainFilter,
    allChecked,
    setAllChecked,
    markedEmailIds,
    setmarkedEmailIds,
    setmarkedEmails,
    markedEmails,
    currentlyOpenedEmail,
    setCurrentlyOpenedEmail,
    isMobile,
    isViewingLinkedInChats,
    setCurrentlyOpenedLinkedInChat
  } = useContext(InboxHubContext)
  const [openEmail] = useOpenedEmailMutation()
  const checkboxOfIcon = <OffCheckboxCustomIcon />
  const checkboxOnIcon = <OnCheckboxCustomIcon />
  const dispatch = useDispatch();
  const [
    fetchLinkedInChats,
    {
      isLoading: isLinkedInChatsLoading,
      isError: isLinkedInChatsError,
      error: linkedInFetchChatsError
    }] = useLazyFetchLinkedInChatsQuery()

  useEffect(() => {
    if (linkedInFetchChatsError) {
      const fallbackMsg = 'LinkedIn Account not linked!'
      const errorMessage =
        linkedInFetchChatsError?.data?.error?.message ??
        linkedInFetchChatsError?.data?.message ??
        fallbackMsg

      toast.error(errorMessage)
    }
  }, [linkedInFetchChatsError])

  const [fetchedChats, setFetchedChats] = useState([])
  const allChatsRef = useRef([])
  const cursorRef = useRef('')

  const getLinkedInChats = async () => {
    try {
      const linkedInChats = await fetchLinkedInChats({
        accountType: 'LINKEDIN',
        cursor: cursorRef.current
      }).unwrap()
      setFetchedChats(prev => [...prev, ...linkedInChats.chats])
      cursorRef.current = linkedInChats.cursor
    } catch (err) {
      toast.error('Failed to fetch LinkedIn chats.')
    }
  }

  useEffect(() => {
    if (isViewingLinkedInChats) {
      getLinkedInChats()
    }
  }, [isViewingLinkedInChats])

  const { getCampaignEmailPayload, setGetCampaignEmailPayload, searchEmailValue } =
    useContext(EmailListingContext)

  const {
    data: { docs: fetchedEmails = [], totalEmailCount = 0 } = {},
    refetch: refetchCampaignEmails,
    isError: isCampaignsEmailError,
    isLoading: isCampaignsEmailLoading,
    isFetching
  } = useFetchCampaignEmailsQuery(getCampaignEmailPayload)

  const [getSentEmails, { isLoading: isSentEmailsLoading, isError: isSentEmailsError }] =
    useGetSentEmailsMutation()

  const [emails, setEmails] = useState([])
  const [searchEmailsInHere, setSearchEmailsInHere] = useState([])
  const [isMainFilterSent, setIsMainFilterSent] = useState(false)
  const [offset, setOffset] = useState(0)
  // to keep track of the current values so that when filters change from outside this component we can call specific emails
  const currentValues = useRef({
    selectedCampaignId: null,
    selectedStatusLabelId: null,
    selectedMainFilter: null,
    offset: 0
  })

  useEffect(() => {
    setIsMainFilterSent(false)
    setAllChecked(false)
    if (workspace?._id) {
      // when user changes the filter id offset must be 0
      if (currentValues.current.selectedMainFilter !== selectedMainFilter) {
        setOffset(0)
        if (selectedMainFilter === 'inbox') {
          // get unread emails
          setGetCampaignEmailPayload((prev) => ({
            ...prev,
            offset: 0,
            unread: false,
            workspaceId: workspace?._id,
            time: new Date().getTime()
          }))
        }
        if (selectedMainFilter === 'unread') {
          // get unread emails
          setGetCampaignEmailPayload((prev) => ({
            ...prev,
            offset: 0,
            unread: true,
            workspaceId: workspace?._id,
            time: new Date().getTime()
          }))
        }
        if (selectedMainFilter === 'sent') {
          // get sent emails
          getSentEmails({ offset: 0, perPage: 20, workspaceId: workspace?._id })
            .unwrap()
            .then((res) => {
              setEmails(res?.docs)
            })
          setIsMainFilterSent(true)
        }
        currentValues.current.selectedMainFilter = selectedMainFilter
        setEmails([])
        return
      }

      // when user changes the campaign or status id offset must be 0
      if (currentValues.current.selectedCampaignId !== selectedCampaignId) {
        setOffset(0)
        setGetCampaignEmailPayload((prev) => ({
          ...prev,
          offset: 0,
          campaignId: selectedCampaignId,
          label: selectedStatusLabelId
        }))
        currentValues.current.selectedCampaignId = selectedCampaignId
        setEmails([])
        return
      }
      if (currentValues.current.selectedStatusLabelId !== selectedStatusLabelId) {
        setOffset(0)
        setGetCampaignEmailPayload((prev) => ({
          ...prev,
          offset: 0,
          campaignId: selectedCampaignId,
          label: selectedStatusLabelId
        }))
        currentValues.current.selectedStatusLabelId = selectedStatusLabelId
        setEmails([])
        return
      }

      if (isMainFilterSent) {
        // get sent emails
        getSentEmails({ offset, perPage: 20, workspaceId: workspace?._id })
          .unwrap()
          .then((res) => {
            setSearchEmailsInHere([...emails, ...fetchedEmails])
            setEmails((prev) => [...prev, ...res?.docs])
          })
        setIsMainFilterSent(true)
      } else {
        setGetCampaignEmailPayload((prev) => ({ ...prev, offset, workspaceId: workspace?._id }))
      }
    }
  }, [selectedCampaignId, selectedStatusLabelId, selectedMainFilter, offset, workspace])
  // and if only only offset change we check whether we have any filter or status label already set so we call only those apis with the updated offset
  useEffect(() => {
    if (selectedMainFilter === 'inbox' || selectedMainFilter === 'unread') {
      if (currentValues.current.offset === offset) {
        setSearchEmailsInHere([...emails.slice(0, emails.length - 20), ...fetchedEmails])
        setEmails([...emails.slice(0, emails.length - 20), ...fetchedEmails])
        const matchedEmail = fetchedEmails.find(
          email => email._id === currentlyOpenedEmail?._id
        );
        if (matchedEmail) {
          setCurrentlyOpenedEmail(matchedEmail);
        } else {
          setCurrentlyOpenedEmail(null)
        }
      } else {
        setSearchEmailsInHere([...emails, ...fetchedEmails])
        setEmails((prev) => [...prev, ...fetchedEmails])
        currentValues.current.offset = offset
      }
    } else {
      if ((currentValues.current.offset === offset && selectedMainFilter === 'sent') && selectedCampaignId) {
        setEmails([...emails.slice(0, emails.length - 20), ...fetchedEmails])
      } else {
        getSentEmails({ offset: 0, perPage: 20, workspaceId: workspace?._id })
          .unwrap()
          .then((res) => {
            setEmails(res?.docs)
          })
        setIsMainFilterSent(true)
      }
    }
  }, [fetchedEmails])

  useEffect(() => {
    if (allChecked) {
      const emailIds = emails.map((email) => email._id)
      const bulkEmails = emails.map((email) => email)
      setmarkedEmailIds([...emailIds])
      setmarkedEmails([...bulkEmails])
    } else {
      setmarkedEmailIds([])
      setmarkedEmails([])
    }
  }, [allChecked])

  const emailsRef = useRef([])

  useEffect(() => {
    const search = searchEmailValue.toLowerCase()

    if (!isViewingLinkedInChats) {
      if (!emailsRef.current.length) {
        emailsRef.current = [...emails]
      }

      if (search) {
        const filteredEmails = searchEmailsInHere.filter(email =>
          email.leads?.email?.toLowerCase().includes(search)
        )
        setEmails(filteredEmails)
      } else {
        setEmails(emailsRef.current)
        emailsRef.current = []
      }
    } else {
      if (!allChatsRef.current.length) {
        allChatsRef.current = [...fetchedChats]
      }

      if (search) {
        const filteredChats = fetchedChats.filter(chat =>
          chat?.profile?.contactInfo?.emails?.[0]?.toLowerCase().includes(search) ||
          chat?.profile?.firstName?.toLowerCase().includes(search) ||
          chat?.profile?.lastName?.toLowerCase().includes(search)
        )
        setFetchedChats(filteredChats)
      } else {
        setFetchedChats(allChatsRef.current)
        allChatsRef.current = []
      }
    }
  }, [searchEmailValue])

  const handleMarkEmail = (id) => {
    if (!markedEmailIds.includes(id)) {
      setmarkedEmailIds([...markedEmailIds, id])
    } else {
      const filtered = markedEmailIds.filter((emailId) => emailId !== id)
      setmarkedEmailIds([...filtered])
    }
  }

  const handleMarkEmailforBulk = (email) => {
    if (!markedEmails.includes(email)) {
      setmarkedEmails([...markedEmails, email])
    } else {
      const filtered = markedEmails.filter((emailId) => emailId !== email)
      setmarkedEmails([...filtered])
    }
  }

  const handleClickEmail = async (email) => {
    setCurrentlyOpenedEmail(email)
    const {data} = await openEmail({ id: email._id, body: { value: true } })
    dispatch(setActualTotalCount(data?.unreadEmailCount))
    if (!isMainFilterSent) {
      if (!getCampaignEmailPayload.unread) {
        refetchCampaignEmails()
      }
    }
  }

  function handleClickMoreEmails () {
    if (!isViewingLinkedInChats) {
      setOffset((prev) => prev + 20)
    } else {
      getLinkedInChats()
    }
  }
  function handleClickLinkedInChat (chat) {
    setCurrentlyOpenedLinkedInChat(chat)
  }
  useEffect(() => {
    if (emails.length < 1) {
      setCurrentlyOpenedEmail(null)
    }
  }, [emails])

  return (
    <NoDataAndWaitingWrapper
      data={isViewingLinkedInChats ? fetchedChats.length : emails.length}
      isLoading={isCampaignsEmailLoading || isSentEmailsLoading || isLinkedInChatsLoading}
      isFetching={ isFetching }
      loadingText='Please Wait'
      isError={isCampaignsEmailError || isSentEmailsError || isLinkedInChatsError}
      errorText='There some problem getting inboxes, please reload the page.'
      noDataText='No Emails at the moment'
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          overflowY: 'auto',
          '&::-webkit-scrollbar': {
            display: 'none'
          }
        }}
      >
        {[
          !isViewingLinkedInChats
            ? (
                emails?.map((email, key) => {
                  const lastReply = !isMainFilterSent
                    ? email?.mailReplies?.[email?.mailReplies?.length - 1] ?? {}
                    : { bodyTextHtml: email?.campaign_email_id?.body ?? '' }
                  const replyHtml = parseBodyContent({ body: lastReply?.bodyText ?? '' })
                  const previewText = extractTextBeforeSeparator(replyHtml)
                  const {
                    email: leadEmailAddress = '',
                    firstName = '',
                    lastName = ''
                  } = email?.leads ?? {}
                  const subject = isMainFilterSent
                    ? email?.campaign_email_id?.subject ?? ''
                    : email?.subject ?? ''
                  return (
                    <Box
                      key={key}
                      sx={{
                        position: 'relative',
                        width: { xs: '100%', sm: '100%' },
                        height: '10rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 1,
                        backgroundColor:
                        email.portal_email_opened || isMainFilterSent ? '#FFF' : '#F2F4F6',
                        borderBottom: '1px solid rgba(228, 228, 229, 1)',
                        cursor: 'pointer',
                        py: 2,
                        color: '#28287B',
                        '&:hover': {
                          backgroundColor: '#F2F4F6',
                          color: '#3F4FF8'
                        },
                        zIndex: email._id === currentlyOpenedEmail?._id ? 1 : 0,
                        boxShadow:
                        email._id === currentlyOpenedEmail?._id
                          ? '0px 0px 10px rgba(0, 0, 0, 0.3)'
                          : ''
                      }}
                      onClick={() => handleClickEmail(email)}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: { xs: 'row' },
                          alignItems: { xs: 'center' }
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: { xs: 'row' },
                            alignItems: 'center',
                            width: '97%'
                          }}
                        >
                          {/* {!sent && ( */}
                          <Checkbox
                            icon={checkboxOfIcon}
                            checkedIcon={checkboxOnIcon}
                            checked={markedEmailIds.includes(email._id)}
                            size={isMobile ? 'medium' : 'small'}
                            onClick={(e) => {
                              e.stopPropagation()
                              handleMarkEmail(email._id)
                              handleMarkEmailforBulk(email?.leads?.email)
                            }}
                          />

                          {/* <Badge
                            overlap='rectangular'
                            anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
                            badgeContent={
                              email.label && (
                                <Box sx={{
                                  width: 18,
                                  height: 18,
                                  borderRadius: 1,
                                  border: '2px solid white',
                                  backgroundColor: '#f0f0f0',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center'
                                }}
                                >
                                  {renderIcon(email.label)}
                                </Box>
                              )
                            }
                          >
                            <Avatar {...stringAvatar(`${firstName ?? ''} ${lastName ?? ''}`, 30)} />
                          </Badge> */}
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              width: '90%'
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                width: '50%'
                              }}
                            >
                              <Typography
                                noWrap
                                sx={{
                                  fontSize: '13px',
                                  lineHeight: 1.5,
                                  color: '#8181B0',
                                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                                  fontWeight: 500
                                }}
                              >
                                {`${firstName ?? ''} ${lastName ?? ''}`}
                              </Typography>
                              <Typography
                                noWrap
                                sx={{
                                  fontSize: '14px',
                                  fontWeight: { xs: 600, md: 700 },
                                  lineHeight: 1.5,
                                  textAlign: 'left',
                                  width: { xs: '50%', sm: '70%', md: '100%', lg: '100%' },
                                  color: '#000000',
                                  fontFamily: 'Plus Jakarta Sans, sans-serif'
                                }}
                              >
                                {leadEmailAddress}
                              </Typography>
                            </Box>
                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-evenly',
                                alignItems: 'center'
                              }}
                            >
                              <SBEmail />
                              {/* <Button
                                sx={{
                                  fontSize: '12px',
                                  borderRadius: 1,
                                  border: '2px solid #cecece',
                                  color: '#000',
                                  p: '2px',
                                  width: '140px',
                                  textOverflow: "ellipsis",
    overflow: "hidden",
    whiteSpace: "nowrap",
                                }}
                              >
                                {'NA Consulting firms NA Consulting firms NA Consulting firms NA Consulting firms'} */}
                              {/* {email ? email?.campaignName : 'NA Consulting firms'} */}
                              {/* </Button> */}
                              <Button
                                sx={{
                                  fontSize: '12px',
                                  borderRadius: 1,
                                  border: '2px solid #cecece',
                                  color: '#000',
                                  p: '2px',
                                  width: '140px',
                                  display: 'flex',
                                  justifyContent: 'center',
                                  ml: '5px'
                                }}
                              >
                                <span
                                  style={{
                                    textOverflow: 'ellipsis',
                                    overflow: 'hidden',
                                    whiteSpace: 'nowrap',
                                    display: 'block',
                                    width: '100%'
                                  }}
                                >
                                  {email ? email?.campaignName : 'NA Consulting firms'}
                                </span>
                              </Button>
                              {email.label && (
                                <Box sx={{
                                  width: 18,
                                  height: 18,
                                  borderRadius: 1,
                                  border: '2px solid white',
                                  backgroundColor: '#f0f0f0',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  ml: '5px',
                                  mr: '5px'
                                }}
                                >
                                  {renderIcon(email.label)}
                                </Box>
                              )}
                            </Box>
                          </Box>
                        </Box>

                        {email.portal_email_opened === false && (
                          <Avatar
                            sx={{
                              width: 5,
                              height: 5,
                              bgcolor: '#3F4FF8',
                              borderRadius: '50%'
                            }}
                          />
                        )}
                      </Box>
                      <Divider sx={{
                        width: '15%',
                        borderBottomWidth: 2,
                        borderColor: '#C4C4C4',
                        marginLeft: 4.8
                      }}
                      />

                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: { xs: 'flex-end', sm: 'flex-end' },
                          justifyContent: 'space-between',
                          width: '98%'
                        }}
                      >
                        <Box sx={{
                          flexDirection: 'column'
                        }}
                        >
                          <Typography
                            noWrap
                            sx={{
                              fontSize: '14px',
                              fontWeight: { xs: 600, md: 700 },
                              lineHeight: 1.5,
                              textAlign: 'left',
                              ml: 4.5,
                              mr: 4.5,
                              width: { xs: '50%', sm: '70%', md: '75%', lg: '75%' },
                              color: '#000000',
                              fontFamily: 'Plus Jakarta Sans, sans-serif'
                            }}
                          >
                            {subject}
                          </Typography>
                          <Typography
                            sx={{
                              fontSize: '14px',
                              color: '#000',
                              textAlign: 'left',
                              width: '75%',
                              ml: 4.5,
                              mr: 4.5,
                              height: 40,
                              textOverflow: 'ellipsis',
                              overflow: 'hidden',
                              lineHeight: 1.5,
                              fontFamily: 'Plus Jakarta Sans, sans-serif',
                              fontWeight: 400
                            }}
                          >
                            {previewText}
                          </Typography>
                        </Box>
                        <Typography
                          sx={{
                            fontSize: { xs: '12px', md: '13px', lg: '11px', xl: '13px' },
                            fontWeight: { xs: 300, md: 400 },
                            lineHeight: '20px',
                            color: 'rgba(40, 40, 123, 0.5)'
                          }}
                        >
                          {formatDate(email?.createdAt, workspace?.timezone?.split(' ')[0])}
                        </Typography>
                      </Box>
                      {email._id === currentlyOpenedEmail?._id && (
                        <div
                          style={{
                            width: '2px',
                            height: '100%',
                            backgroundColor: '#3F4FF8',
                            position: 'absolute',
                            right: '0',
                            top: '0'
                          }}
                        />
                      )}
                    </Box>
                  )
                })
              )
            : (
                [...fetchedChats].filter(chat => chat).map((chat, i) => {
                  const { profile = {} } = chat
                  return (
                    <Box
                      key={i}
                      sx={{
                        position: 'relative',
                        width: { xs: '100%', sm: '100%' },
                        height: '8rem',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 2,
                        backgroundColor: '#FFF',
                        borderBottom: '1px solid rgba(228, 228, 229, 1)',
                        cursor: 'pointer',
                        py: 2,
                        color: '#28287B',
                        '&:hover': {
                          backgroundColor: '#F2F4F6',
                          color: '#3F4FF8'
                        }
                      }}
                      onClick={() => handleClickLinkedInChat(chat)}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: { xs: 'row' },
                          alignItems: { xs: 'center' }
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: { xs: 'row' },
                            alignItems: 'center',
                            width: '97%'
                          }}
                        >
                          <Avatar
                            alt='Remy Sharp'
                            src={profile?.profilePhoto}
                            sx={{
                              height: { xs: '25px', sm: '25px', md: '30px', lg: '30px' },
                              width: { xs: '25px', sm: '25px', md: '30px', lg: '30px' },
                              mx: 1
                            }}
                          />
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              width: '75%'
                            }}
                          >
                            <Typography
                              color='text.secondary'
                              noWrap
                              sx={{
                                fontSize: '14px',
                                lineHeight: '20px'
                              }}
                            >
                              {profile?.contactInfo?.emails?.[0]}
                            </Typography>
                            <Typography
                              noWrap
                              sx={{
                                fontSize: '14px',
                                fontWeight: { xs: 600, md: 500 },
                                lineHeight: '20px',
                                textAlign: 'left',
                                width: { xs: '50%', sm: '70%', md: '100%', lg: '100%' },
                                color: '#000000'
                              }}
                            >
                              {`${profile?.firstName} ${profile?.lastName}`}
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </Box>
                  )
                })
              )
        ]}
      </Box>
      {(emails.length > 19 && offset < totalEmailCount) &&
        <Box
          key={emails.length + 1}
          onClick={handleClickMoreEmails}
          sx={{
            border: 'none',
            outline: 'none',
            paddingY: 1,
            color: 'rgb(56, 56, 56)',
            '&:hover': { color: '#000000' },
            display: 'flex',
            justifyContent: 'center',
            cursor: 'pointer',
            lineHeight: 1.5,
            fontSize: '16px',
            fontWeight: 600,
            fontFamily: 'Plus Jakarta Sans, sans-serif'
          }}
        >
          {isCampaignsEmailLoading
            ? (
              <CircularProgress />
              )
            : (
            `Get More ${isViewingLinkedInChats ? 'Chats' : 'Emails'}`
              )}
        </Box>}
    </NoDataAndWaitingWrapper>
  )
}

export default EmailListing

function parseBodyContent ({ body, trim = true }) {
  // Create a temporary DOM element to decode HTML entities
  const tempElement = document.createElement('div')
  tempElement.innerHTML = body
  const decodedString = tempElement.textContent || tempElement.innerText

  // Remove HTML tags
  const plainString = decodedString
    .replace(/<[^>]+>/g, '')
    .replace(/p\.\w+\s*{[^}]*}|\s*span\.\w+\s*{[^}]*}/g, '')

  if (!trim) {
    return plainString
  }

  return plainString.length <= 110 ? plainString : plainString.substring(0, 110 - 3) + '...'
}

function extractTextBeforeSeparator (bodyText) {
  const cleanedText = bodyText.replace(/P {margin-top:0;margin-bottom:0;}/g, '').trim()

  const onIndex = cleanedText.indexOf('On')
  const fromIndex = cleanedText.indexOf('From:')

  const separatorIndex = Math.min(
    onIndex !== -1 ? onIndex : cleanedText.length,
    fromIndex !== -1 ? fromIndex : cleanedText.length
  )

  return separatorIndex !== -1 ? cleanedText.substring(0, separatorIndex).trim() : cleanedText
}

const formatDate = (timestamp, timezone) => {
  const date = moment(timestamp)
  const oneMonthAgo = moment().subtract(25, 'days')
  if (date.isBefore(oneMonthAgo)) {
    return moment(date).tz(timezone).format('DD/MM/YYYY')
  } else {
    return date.fromNow()
  }
}
