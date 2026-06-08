import React, { useEffect, useContext } from 'react'
import { Box, Divider, Stack } from '@mui/material'
import { useGetCampaignEmailsReplyMutation } from 'src/services/unibox-service'
import RecipientInfo from 'src/components/inboxHubV2/RecipientInfo'
import Reply from 'src/components/inboxHubV2/Reply'
import NoDataAndWaitingWrapper from 'src/components/inboxHubV2/NoDataAndWaitingWrapper'
import moment from 'moment'
import ScrollablePopup from 'src/components/inboxHubV2/ScrollablePopup'
import EditContactForm from 'src/components/inboxHubV2/EditContactsForm'
import { usePopups } from 'src/hooks/InboxHubHooks'
import AddToCampaignForm from 'src/components/inboxHubV2/AddToCampaignForm'
import ForwardEmail from 'src/components/inboxHubV2/ForwardEmail'
import DeleteEmailThread from 'src/components/inboxHubV2/DeleteEmailThread'
import RemoveLead from 'src/components/inboxHubV2/RemoveLead'
import CreateNewLabel from 'src/components/inboxHubV2/CreateNewLabel'
import { InboxHubContext } from 'src/pages/InboxHub'
import toast from 'react-hot-toast'
import EditLeadKeepEditing from './EditLeadKeepEditing'
import LinkedInChatBox from './LinkedInChatBox'
import { getDateLabel } from 'src/utils/util'
import ReplyButton from './ReplyButton'
import ForwardButton from './ForwardButton'
import { useSelector } from 'react-redux'

const EmailContent = ({ email }) => {
  const {
    currentlyOpenedEmail, selectedMainFilter, currentlyOpenedLinkedInChat, isViewingLinkedInChats,
    setMailReplies, mailReplies, setCreateAnEmailOpen, setCurrentPopUpOpened
  } = useContext(InboxHubContext)
  const navMenuOpen = useSelector((state) => state.sideNavLayout.navMenuOpen)

  const [
    getCampaignEmailsReply,
    { isLoading: isCampaignsEmailReplyLoading, isError: isCampaignsEmailReplyError }
  ] = useGetCampaignEmailsReplyMutation()
  const { leads, label, subject, campaignName, sequenceStep } = currentlyOpenedEmail ?? {}
  useEffect(() => {
    if (currentlyOpenedEmail && selectedMainFilter !== 'sent') {
      try {
        getCampaignEmailsReply({
          campaignEmailId: currentlyOpenedEmail._id
        })
          .unwrap()
          .then((data) => {
            setMailReplies(data.docs)
          })
      } catch (e) {
        toast.error('Some problems fetching email replies.')
      }
    } else {
      setMailReplies([
        {
          date: new Date(),
          accountId: '',
          bodyText: currentlyOpenedEmail?.campaign_email_id?.body ?? '',
          bodyTextHtml: '',
          campaignEmailId: '',
          campaignId: '',
          from: currentlyOpenedEmail?.fromAccount?.email ?? '',
          inReplyTo: '',
          subject: currentlyOpenedEmail?.campaign_email_id?.subject ?? '',
          to: currentlyOpenedEmail?.leads?.email ?? ''
        }
      ])
    }
  }, [currentlyOpenedEmail])

  const { handleClosePopup } = usePopups()
  const { currentPopUpOpened } = useContext(InboxHubContext)
  const findIfRepliesEmpty = () => {
    if (currentlyOpenedEmail) {
      return !!mailReplies.length && !!currentlyOpenedEmail
    }
    return !!currentlyOpenedLinkedInChat
  }

  let lastRenderedDate = null
  return (
    <NoDataAndWaitingWrapper
      data={findIfRepliesEmpty()}
      isLoading={isCampaignsEmailReplyLoading}
      loadingText='Loading Replies'
      isError={isCampaignsEmailReplyError}
      errorText='Something went wrong while fetching the replies.'
      noDataText={isViewingLinkedInChats ? 'No chat is selected' : 'empty'}
    >
      {!currentlyOpenedLinkedInChat
        ? (
          <Box
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'center',
              boxShadow: '0px 12px 15px 0px #4B71970D',
              borderRadius: '12px',
              flexDirection: 'column',
              overflowY: 'hidden',
              gap: 2,
              '&::-webkit-scrollbar': { width: '14px' },
              '&::-webkit-scrollbar-track': { borderRadius: '60px' },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: '#E4E4E5',
                borderRadius: '10px',
                border: '4px solid rgba(0, 0, 0, 0)',
                backgroundClip: 'padding-box'
              },
              '&::-webkit-scrollbar-thumb:hover': { backgroundColor: '#d5d5d5' },
              position: 'relative'
            }}
          >
            <RecipientInfo
              recipientInfo={{
                leads,
                label: selectedMainFilter !== 'sent'
                  ? label
                  : currentlyOpenedEmail?.campaign_email_id?.label,
                emailSubject: subject,
                campaignName,
                sequenceStep,
                campaignId: currentlyOpenedEmail?.campaign_id,
                sequenceId: currentlyOpenedEmail?.sequence_id
              }}
            />
            <Stack
              gap={3}
              sx={{
                width: '100%',
                height: '70%',
                overflowY: 'auto',
                '&::-webkit-scrollbar': { width: '14px' },
                '&::-webkit-scrollbar-track': { borderRadius: '60px' },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: '#E4E4E5',
                  borderRadius: '10px',
                  border: '4px solid rgba(0, 0, 0, 0)',
                  backgroundClip: 'padding-box'
                },
                '&::-webkit-scrollbar-thumb:hover': { backgroundColor: '#d5d5d5' }
              }}
            >
              {/* {Array.isArray(mailReplies) &&
                mailReplies.map((reply, i) => {
                  const { date: currentDate } = reply
                  let shouldRenderDateSeparator = false

                  if (previousDate) {
                    if (previousDate !== currentDate) {
                      shouldRenderDateSeparator = true
                    }
                  } else {
                    previousDate = currentDate
                  }
                  return (
                    <Stack key={i}>
                      {shouldRenderDateSeparator ?? (
                        <Typography sx={{ fontSize: '10px' }}>
                          {moment(currentDate).format('DD-MMMM-YYYY')}
                        </Typography>
                      )}
                      <Reply key={i} reply={reply} email={email} />
                      {i === mailReplies.length - 1 && (
                        <Divider sx={{ color: '#8181B0', fontSize: '12px' }}>sssss
                          {moment(currentDate).format('DD-MMMM-YYYY')}
                        </Divider>
                      )}
                    </Stack>
                  )
                })} */}
              {Array.isArray(mailReplies) &&
                  mailReplies.map((reply, i) => {
                    const formattedDate = moment(reply.date).format('YYYY-MM-DD')
                    const shouldRenderDateHeader = lastRenderedDate !== formattedDate
                    const dateLabel = getDateLabel(reply.date)
                    const content = (
                      <Stack key={i} spacing={1}>
                        {shouldRenderDateHeader && (
                          <Divider
                            textAlign='center'
                            sx={{
                              alignItems: 'flex-start',
                              '&::before, &::after': {
                                borderColor: '#D7D9E6'
                              },
                              color: '#8181B0',
                              fontSize: '12px'
                            }}
                          >
                            {dateLabel}
                          </Divider>
                        )}
                        <Reply reply={reply} email={email} />
                        {/* {renderDivider && (
                          <Divider sx={{ color: '#8181B0', fontSize: '12px', mt: 1 }}>
                            {dateLabel}
                          </Divider>
                        )} */}
                      </Stack>
                    )
                    if (shouldRenderDateHeader) lastRenderedDate = formattedDate
                    return content
                  })}
            </Stack>
            <div
              style={{
                position: 'fixed',
                bottom: '10px',
                display: 'flex',
                gap: 10,
                background: '#f1f1f1',
                width: navMenuOpen ? '51%' : '58%',
                padding: '10px',
                borderRadius: '10px'
              }}
            >
              <ReplyButton onClick={() => setCreateAnEmailOpen(true)} />
              <ForwardButton onClick={() => setCurrentPopUpOpened('forward')} />
            </div>
          </Box>
          )
        : (
          <LinkedInChatBox />
          )}
      <ScrollablePopup
        open={currentPopUpOpened.length}
        onClose={handleClosePopup}
        title='Scrollable'
      >
        {(currentPopUpOpened === 'editlead' || currentPopUpOpened === 'editleadkeepediting') && (
          <EditContactForm handleClosePopup={handleClosePopup} />
        )}
        {currentPopUpOpened === 'addtocampaign' && (
          <AddToCampaignForm handleClosePopup={handleClosePopup} />
        )}
        {currentPopUpOpened === 'delete' && (
          <DeleteEmailThread handleClosePopup={handleClosePopup} />
        )}
        {currentPopUpOpened === 'removelead' && <RemoveLead handleClosePopup={handleClosePopup} />}
        {currentPopUpOpened === 'forward' && <ForwardEmail handleClosePopup={handleClosePopup} />}
        {currentPopUpOpened === 'createNewLabel' && (
          <CreateNewLabel handleClosePopup={handleClosePopup} />
        )}

      </ScrollablePopup>
      {currentPopUpOpened === 'editleadkeepediting' && (
        <ScrollablePopup
          open={currentPopUpOpened.length}
          title='Scrollable'
        >
          <EditLeadKeepEditing handleClosePopup={handleClosePopup} />
        </ScrollablePopup>
      )}

    </NoDataAndWaitingWrapper>
  )
}

export default EmailContent
