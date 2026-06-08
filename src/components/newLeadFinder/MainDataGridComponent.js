import { DataGrid, GridColumnMenuFilterItem, GridColumnMenuManageItem } from '@mui/x-data-grid'
import { Box, Checkbox, Typography, useTheme } from '@mui/material'
import CustomPaginationFooter from '@components/customPaginationFooter'
import { useState } from 'react'
import { OnCheckboxCustomIcon } from '@assets/general/OnCheckboxCustomIcon'
import { OffCheckboxCustomIcon } from '@assets/general/OffCheckboxCustomIcon'
import { useDispatch, useSelector } from 'react-redux'
import { setSeachData } from '@store/reducers/search'
import { toast } from 'react-hot-toast'
import SignalCellularAlt1BarRoundedIcon from '@mui/icons-material/SignalCellularAlt1BarRounded'
import SignalCellularAlt2BarRoundedIcon from '@mui/icons-material/SignalCellularAlt2BarRounded'
import SignalCellularAltRoundedIcon from '@mui/icons-material/SignalCellularAltRounded'
import useUserVerification from '@hooks/useUserVerification'
import { useGetCurrentPlanQuery } from '@services/billing-service'
import { planNames } from '@utils/constant'
import { useStyles } from '@utils/LeadFinderUtils'
import { columns } from './columns'

const checkboxOfIcon = <OffCheckboxCustomIcon />
const checkboxOnIcon = <OnCheckboxCustomIcon />

const CustomCheckbox = (props) => (
  <Checkbox {...props} icon={checkboxOfIcon} checkedIcon={checkboxOnIcon} />
)

const CustomColumnMenu = (props) => {
  const itemProps = {
    colDef: props.colDef,
    onClick: props.hideMenu
  }
  return (
    <>
      <GridColumnMenuFilterItem {...itemProps} />
      <GridColumnMenuManageItem {...itemProps} />
    </>
  )
}

export default function MainDataGridComponent ({
  dataGridStyles, selectMenuDropdown, slotPropStyles, alignment, companyColumns,
  usedFilter, usedTotal, usedLeads, isFindLeadsLoading, isfindCompaniesLoading, leadsCredits, setSelectMenuDropdown, setSelectFirstResults,
  setSelectLastResults, apiRef, selectedRows, handleNewTabPaginationChange, newTabPagination, selectedCompanyRows, setIsLeadDetailDrawerOpen,
  setRowClickedId, activeSavedTab, setPaginationModel, paginationModel,
  // Dialog state and handlers
  // dialogOpen, setDialogOpen, hoveredScore, setHoveredScore, hoveredDate, setHoveredDate,hoveredRow, setHoveredRow, intentGraphLoading, setIntentGraphLoading,
  handleMouseEnter
}) {
  const handlePaginationChange = (newModel) => {
    setPaginationModel(newModel);
  };
  const classes = useStyles()
  const dispatch = useDispatch()
  const theme = useTheme()
  const [columnVisibilityModel, setColumnVisibilityModel] = useState({
    employees: false,
    industry: false,
    keywords: false,
    company_location: false,
    status: false,
    crunchbase_url: false,
    languages: false,
    twitter_url: false,
    website_url: false,
    total_funding: false
  })
  const currentPlan = useGetCurrentPlanQuery()
  const planId = currentPlan?.currentData?.subscription?.leads?.planId ?? currentPlan?.currentData?.subscription?.sendingWarmup?.planId
  const { isEarlyBirdAccessUser: isEarlyBirdUser, isAppSumoUser: isAppSumo } = useUserVerification()
  const planName = isEarlyBirdUser || isAppSumo ? 'earlyBird' : (planNames[planId] ?? 'free')
  const serachDataFromRedux = useSelector((state) => state?.search)
  const [lastErrorToast, setLastErrorToast] = useState(null)

  const getRelevantIntentByScore = (row, intentScore) => {
    const intents = row?.intent || []
    return intents.find(intent => {
      const score = intent.composite_score
      if (intentScore === 'high') return score >= 76 && score <= 100
      if (intentScore === 'medium') return score >= 63 && score <= 75
      if (intentScore === 'low') return score >= 0 && score <= 62
      return false
    })
  }

  const getRelevantIntentByTopic = (row, intentTopics) => {
    const intents = row?.intent || []
    return intents.find(intent => intentTopics.includes(intent.topic))
  }

  const handleSetSelectedRows = (data) => {
    if (leadsCredits < data?.length) {
      const toastId = toast.error(
        `You don't have enough lead balance to select ${data.length} leads`,
        {
          duration: 2000,
          id: lastErrorToast
        }
      )
      setLastErrorToast(toastId)
      return
    }
    if (alignment === 'Companies') {
      dispatch(
        setSeachData({
          ...serachDataFromRedux,
          selectedCompanyRows: data
        })
      )
    } else {
      dispatch(
        setSeachData({
          ...serachDataFromRedux,
          selectedRows: data
        })
      )
    }
    // Clear range selection when manual selection is made
    if (data.length > 0) {
      setSelectMenuDropdown({
        selectPage: false,
        selectAll: false,
        selectFirst: false
      })
      setSelectFirstResults(1)
      setSelectLastResults(25)
    }
    if (alignment === 'Companies') {
      dispatch(
        setSeachData({
          ...serachDataFromRedux,
          selectedCompanyRows: data
        })
      )
    } else {
      dispatch(
        setSeachData({
          ...serachDataFromRedux,
          selectedRows: data
        })
      )
    }
  }
  const handleColumnVisibilityChange = (newVisibilityModel) => {
    setColumnVisibilityModel(newVisibilityModel)
  }

  const scoreStyle = {
    fontWeight: 'bold',
    marginRight: '8px'
  }
  return (
    <DataGrid
      sx={{
        ...dataGridStyles,
        minHeight: 400,
        height: '100%',
        filter: selectMenuDropdown?.selectFirst
          ? 'blur(5px)'
          : 'none',
        pointerEvents: selectMenuDropdown?.selectFirst
          ? 'none'
          : 'auto'
      }}
      slotProps={slotPropStyles}
      paginationMode='server'
      className={classes.customDataGrid}
      columns={
        alignment === 'Companies'
          ? companyColumns.map((column) => {
            if (column.field === 'intent.composite_score') {
              return {
                ...column,
                renderCell: ({ row }) => {
                  const { intentScore } = usedFilter
                  let relevantIntent = null

                  if (!intentScore) {
                    relevantIntent = row?.intent?.[0]
                  } else {
                    relevantIntent = getRelevantIntentByScore(
                      row,
                      intentScore
                    )
                  }

                  if (!relevantIntent) return 'N/A'

                  const { composite_score: score } = relevantIntent

                  return (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center'
                      }}
                    >
                      <span style={scoreStyle}>
                        {score >= 1 && score <= 35
                          ? 'Low'
                          : score >= 36 && score <= 65
                            ? 'Medium'
                            : 'High'}
                      </span>
                      {score >= 1 && score <= 35 && (
                        <SignalCellularAlt1BarRoundedIcon
                          style={{ color: '#5feda6' }}
                        />
                      )}
                      {score >= 36 && score <= 65 && (
                        <SignalCellularAlt2BarRoundedIcon
                          style={{ color: '#5feda6' }}
                        />
                      )}
                      {score >= 66 && score <= 100 && (
                        <SignalCellularAltRoundedIcon
                          style={{ color: '#5feda6' }}
                        />
                      )}
                    </div>
                  )
                }
              }
            }

            if (column.field === 'intent.topic') {
              return {
                ...column,
                valueGetter: ({ row }) => {
                  const { intentScore, intentTopic } = usedFilter
                  let relevantIntent = null

                  if (intentTopic && intentTopic.length > 0) {
                    relevantIntent = getRelevantIntentByTopic(
                      row,
                      intentTopic
                    )
                  }

                  if (!relevantIntent && intentScore) {
                    relevantIntent = getRelevantIntentByScore(
                      row,
                      intentScore
                    )
                  }

                  return relevantIntent
                    ? relevantIntent.topic
                    : 'N/A'
                }
              }
            }

            if (column.field === 'intent.category') {
              return {
                ...column,
                valueGetter: ({ row }) => {
                  const { intentScore, intentTopic } = usedFilter
                  let relevantIntent = null

                  if (intentTopic && intentTopic.length > 0) {
                    relevantIntent = getRelevantIntentByTopic(
                      row,
                      intentTopic
                    )
                  }

                  if (!relevantIntent && intentScore) {
                    relevantIntent = getRelevantIntentByScore(
                      row,
                      intentScore
                    )
                  }

                  return relevantIntent
                    ? relevantIntent.category
                    : 'N/A'
                }
              }
            }
            return {
              ...column,
              valueGetter: ({ row }) => {
                const fieldValue = row[column.field]
                return fieldValue === '' || fieldValue == null
                  ? '-'
                  : fieldValue
              }
            }
          })
          : columns(theme, planName).map((column) => {
            if (column.field === 'email') {
              return {
                ...column,
                valueGetter: ({ row }) => '****@email.com'
              }
            }
            if (column.field === 'intent.topic') {
              return {
                ...column,
                valueGetter: ({ row }) => {
                  const fieldValue = row?.intent?.[0]?.topic
                  return fieldValue === '' || fieldValue == null
                    ? 'N/A'
                    : fieldValue
                }
              }
            }
            if (column.field === 'intent.category') {
              return {
                ...column,
                valueGetter: ({ row }) => {
                  const fieldValue = row?.intent?.[0]?.category
                  return fieldValue === '' || fieldValue == null
                    ? 'N/A'
                    : fieldValue
                }
              }
            }
            if (column.field === 'company') {
              return {
                ...column,
                renderCell: ({ row }) => {
                  return (
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        width: '100%'
                      }}
                    >
                      <Typography
                        sx={{
                          color: theme?.palette.primary.primaryText,
                          fontSize: '13px',
                          fontWeight: '500',
                          lineHeight: '16px',
                          letterSpacing: '0em',
                          cursor: 'pointer',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          width: '150px'
                        }}
                      >
                        {row?.organization?.name || 'N/A'}
                      </Typography>

                      {/* {score && (
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center'
                          }}
                        >
                          {score >= 1 && score <= 35 && (
                            <SignalCellularAlt1BarRoundedIcon
                              onMouseEnter={() =>
                                handleMouseEnter({
                                  score,
                                  date,
                                  data,
                                  domain
                                })}
                              style={{ color: '#3F4FF8' }}
                            />
                          )}
                          {score >= 36 && score <= 65 && (
                            <SignalCellularAlt2BarRoundedIcon
                              onMouseEnter={() =>
                                handleMouseEnter({
                                  score,
                                  date,
                                  data,
                                  domain
                                })}
                              style={{ color: '#3F4FF8' }}
                            />
                          )}
                          {score >= 66 && score <= 100 && (
                            <SignalCellularAltRoundedIcon
                              onMouseEnter={() =>
                                handleMouseEnter({
                                  score,
                                  date,
                                  data,
                                  domain
                                })}
                              style={{ color: '#3F4FF8' }}
                            />
                          )}
                        </div>
                      )} */}
                    </Box>
                  )
                }
              }
            }
            if (column.field === 'intent.composite_score') {
              return {
                ...column,
                renderCell: ({ row }) => {
                  const score = row?.intent?.[0]?.composite_score
                  const date = row?.intent?.[0]?.date
                  if (!score || score < 1 || score > 100) {
                    return 'N/A'
                  }

                  return (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center'
                      }}
                    >
                      <span style={scoreStyle}>
                        {score >= 1 && score <= 35
                          ? 'Low'
                          : score >= 36 && score <= 65
                            ? 'Medium'
                            : 'High'}
                      </span>
                      {score >= 0 && score <= 62 && (
                        <SignalCellularAlt1BarRoundedIcon
                          onMouseEnter={() =>
                            handleMouseEnter({ score, date, row })}
                          style={{ color: '#5feda6' }}
                        />
                      )}
                      {score >= 63 && score <= 75 && (
                        <SignalCellularAlt2BarRoundedIcon
                          onMouseEnter={() =>
                            handleMouseEnter({ score, date, row })}
                          style={{ color: '#5feda6' }}
                        />
                      )}
                      {score >= 76 && score <= 100 && (
                        <SignalCellularAltRoundedIcon
                          onMouseEnter={() =>
                            handleMouseEnter({ score, date, row })}
                          style={{ color: '#5feda6' }}
                        />
                      )}
                    </div>
                  )
                }
              }
            }
            return column
          })
      }
      rows={usedLeads || []}
      loading={isFindLeadsLoading || isfindCompaniesLoading}
      pageSizeOptions={[10, 25, 50, 100]}
      checkboxSelection
      keepNonExistentRowsSelected
      rowCount={usedTotal}
      onRowClick={(e) => {
        setIsLeadDetailDrawerOpen(true)
        setRowClickedId(e.id)
      }}
      rowSelectionModel={alignment === 'People' ? selectedRows : selectedCompanyRows}
      onRowSelectionModelChange={
        handleSetSelectedRows
      }
      rowSelection
      getRowId={(row) => row?.company_id || row?.id}
      columnVisibilityModel={columnVisibilityModel}
      onColumnVisibilityModelChange={handleColumnVisibilityChange}
      columnMenuOptions={{
        showAllColumns: true,
        hideAllColumns: true
      }}
      apiRef={apiRef}
      slots={{
        baseCheckbox: CustomCheckbox,
        columnMenu: CustomColumnMenu,
        columnMenuIcon: () => null,
        footer: () => (
          <CustomPaginationFooter
            paginationModel={activeSavedTab === 'new' ? newTabPagination : paginationModel}
            onPaginationModelChange={activeSavedTab === 'new' ? handleNewTabPaginationChange : handlePaginationChange}
            rowCount={usedTotal}
          />
        )
      }}
    />
  )
}
