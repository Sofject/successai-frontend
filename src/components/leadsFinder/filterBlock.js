import React, { useEffect, useState, useRef } from 'react'
import {
  Autocomplete,
  Box,
  Checkbox,
  TextField,
  Typography,
  Radio,
  useTheme,
  Slider,
  Dialog,
  DialogContent,
  DialogTitle,
  createTheme,
  Button,
  FormControlLabel,
  Switch,
  Grid,
  Chip
} from '@mui/material'
import { filterList, filterIndustryList } from 'src/assets/data.js'
import { OffCheckboxCustomIcon } from 'src/assets/general/OffCheckboxCustomIcon'
import { OnCheckboxCustomIcon } from 'src/assets/general/OnCheckboxCustomIcon'
import LocationSearch from './locationSearch'
import IntentSearch from './intentSearch'

import { FaChevronDown } from 'react-icons/fa'
import { toast } from 'react-hot-toast'
import CsvImport from '../campaigns/CsvImport'
import useMediaQuery from '@mui/material/useMediaQuery'
import useUserVerification from 'src/hooks/useUserVerification'
const checkboxOfIcon = <OffCheckboxCustomIcon />
const checkboxOnIcon = <OnCheckboxCustomIcon />

const FilterBlock = ({
  filter,
  onChange,
  clearLocation,
  setClearLocation,
  category,
  onKeyPressSearch
}) => {
  const [filtersData, setFiltersData] = useState([])
  const [suggest] = useState('')
  const [km, setKm] = useState(0)
  const theme = useTheme()
  const [value, setValue] = useState(true)
  const [currentFieldName, setCurrentFieldName] = useState(null)
  const [openDialog, setOpenDialog] = useState(false)
  const [defaultValue, setDefaultValue] = useState([])
  const [state, setState] = useState({
    include_past: false
  })
  const [focusedFields, setFocusedFields] = useState([])

  const handleFocus = (index) => {
    const newFocusedFields = [...focusedFields]
    newFocusedFields[index] = true
    setFocusedFields(newFocusedFields)
  }

  const handleBlur = (index) => {
    const newFocusedFields = [...focusedFields]
    newFocusedFields[index] = false
    setFocusedFields(newFocusedFields)
  }

  const customTheme = createTheme({
    breakpoints: {
      values: {
        xs: 0,
        sm: 1484, // Change the maximum width for 'sm' breakpoint to 700 pixels
        md: 960,
        lg: 1280,
        xl: 1920
      }
    }
  })
  const isSmallScreen = useMediaQuery(customTheme.breakpoints.down('sm'))

  const handleAutocompleteChange = (name, value, parent = null) => {
    if (parent && value.length > 1) {
      value = [...value, ...parent]
    }
    if (name === 'email_type') {
    } else if (name === 'employer') {
      setDefaultValue(value)
      value = value.map((v) => (state.include_past === true ? `'${v}'::include_past` : `'${v}'`))
    } else {
      value = value.map((v) => v.value || v)
    }
    onChange(name, value)
  }

  const handleClickOpen = () => {
    setOpenDialog(true)
  }

  const handleClose = () => {
    setOpenDialog(false)
  }

  useEffect(() => {
    if (filter.employer) {
      const valueMap = defaultValue.length > 0 ? defaultValue : filter.employer
      const value = valueMap.map((v) =>
        state.include_past === true ? `'${v}'::include_past` : `'${v}'`
      )
      onChange('employer', value)
    }
  }, [state])

  const handleChange = (event) => {
    setState({
      ...state,
      [event.target.name]: event.target.checked
    })
  }

  const handlingDropDown = (item) => {
    return suggest[item.name]?.length > 1 ? suggest[item.name] : item.menuItems
  }

  const valuetext = (value) => {
    setKm(value)
  }
  const { buyersIntendFields: userVerifiedStatus, isFreeUser } = useUserVerification()
  const filteredFilterList = filterList.filter((item) => {
    if (isFreeUser || userVerifiedStatus) {
      return !['intentScore', 'intentTopic', 'school'].includes(item.name)
    }
    return true
  })

  useEffect(() => {
    category === 'Companies'
      ? setFiltersData(filterIndustryList)
      : setFiltersData(filteredFilterList)
  }, [category])

  const valueHandler = (val) => {
    setValue(val)
  }
  const labelHandler = (label) => {
    setCurrentFieldName(label)
  }

  useEffect(() => {
    if (value === false && currentFieldName) {
      const errorMessage = `Select valid ${currentFieldName.replace('_', ' ')} from dropdown`
      toast.error(errorMessage)
      setValue(true)
      setCurrentFieldName(null)
    }
  }, [value, currentFieldName, state])

  const handleInputChange = (name, value) => {
    if (!value) return onChange(name, [])
    onChange(name, [value])
  }
  const revenueFilterValue =
    filter.revenue?.map((rev) =>
      filteredFilterList
        .find((item) => item.name === 'revenue')
        ?.menuItems?.find((el) => el.value === rev)
    ) || []

  const onKeyDown = (event) => {
    onKeyPressSearch(event)
  }
  const inputRef = useRef(null)

  const capitalizeFirstLetter = (str) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
  }

  const [showMore, setShowMore] = useState(false)

  return filtersData.map((item, index) => (
    <React.Fragment key={index}>
      <Box sx={{ width: '100%' }}>
        <Typography
          sx={{ fontWeight: 'bold', color: theme.palette.primary.main, fontSize: '18px' }}
        >
          {item?.title}
        </Typography>
      </Box>
      <Box
        key={index}
        sx={{
          borderRadius: '10px',
          my: 1,
          px: 1.8,
          py: 0.1,
          width: '100%',
          height: '100%',
          display: item.name === 'include_past' ? (filter.employer ? 'flex' : 'none') : 'flex',
          flexDirection: 'column',
          border: `2px solid ${theme.palette.grey[400]}`
        }}
      >
        {item.label === 'KM' || item.label === 'Include Past Employers'
          ? (
            <></>
          )
          : (
            <></>
          )}
        {item.select
          ? (item.name === 'geo'
            ? (
              <LocationSearch
                item={item}
                handleChange={handleAutocompleteChange}
                valueHandler={valueHandler}
                labelHandler={labelHandler}
                filter={filter}
                clearLocation={clearLocation}
                setClearLocation={setClearLocation}
                companyLocation={false}
                FaChevronDown={<FaChevronDown size={14} color={theme.palette.primary.primaryText} />}
                distance={km}
                department={false}
                intentTopic={false}
              />
            ) : item.name === 'nGeo'
              ? (<LocationSearch
                item={item}
                handleChange={handleAutocompleteChange}
                valueHandler={valueHandler}
                labelHandler={labelHandler}
                filter={filter}
                clearLocation={clearLocation}
                setClearLocation={setClearLocation}
                FaChevronDown={<FaChevronDown size={14} color={theme.palette.primary.primaryText} />}
                distance={km}
                department={false}
                intentTopic={false}
                companyLocation
              />)
              : item.name === 'oGeo'
                ? (
                  <LocationSearch
                    item={item}
                    handleChange={handleAutocompleteChange}
                    valueHandler={valueHandler}
                    labelHandler={labelHandler}
                    filter={filter}
                    clearLocation={clearLocation}
                    setClearLocation={setClearLocation}
                    FaChevronDown={<FaChevronDown size={14} color={theme.palette.primary.primaryText} />}
                    distance={km}
                    department={false}
                    intentTopic={false}
                    companyLocation
                  />
                )
                : item.name === 'cGeo'
                  ? (
                    <LocationSearch
                      item={item}
                      handleChange={handleAutocompleteChange}
                      valueHandler={valueHandler}
                      labelHandler={labelHandler}
                      filter={filter}
                      clearLocation={clearLocation}
                      setClearLocation={setClearLocation}
                      FaChevronDown={<FaChevronDown size={14} color={theme.palette.primary.primaryText} />}
                      distance={km}
                      department={false}
                      intentTopic={false}
                      companyLocation
                    />
                  ) : item.name === 'intentTopic'
                    ? (
                      <IntentSearch
                        item={item}
                        handleChange={handleAutocompleteChange}
                        valueHandler={valueHandler}
                        labelHandler={labelHandler}
                        filter={filter}
                        clearLocation={clearLocation}
                        setClearLocation={setClearLocation}
                        FaChevronDown={<FaChevronDown size={14} color={theme.palette.primary.primaryText} />}
                        distance={km}
                        department={false}
                        intentTopic
                        companyLocation
                      />
                    )
                    : item.name === 'intentScore'
                      ? (
                        <LocationSearch
                          item={item}
                          handleChange={handleAutocompleteChange}
                          valueHandler={valueHandler}
                          labelHandler={labelHandler}
                          filter={filter}
                          clearLocation={clearLocation}
                          setClearLocation={setClearLocation}
                          FaChevronDown={<FaChevronDown size={14} color={theme.palette.primary.primaryText} />}
                          distance={km}
                          department={false}
                          intentTopic={false}
                          companyLocation
                          intentScore
                        />
                      )
                      : (
                        <>
                          <Box
                            sx={{
                              marginLeft: '16px',
                              marginTop: '4px',
                              marginLeftTop: filter[item.name]?.length < 1 ? '0px' : '16px',
                              width: '100%' // Adjusted to full width for better alignment
                            }}
                          >
                            {filter[item.name]?.length > 0 && (
                              <Box
                                display='flex'
                                alignItems='center'
                                justifyContent='space-between'
                                width='100%'
                              >
                                <Box display='flex' alignItems='center'>
                                  <Typography>{item.icon}</Typography>
                                  <Typography sx={{ fontWeight: 'bold', marginLeft: '8px' }}>
                                    {item.label}
                                  </Typography>
                                  <Box
                                    sx={{
                                      backgroundColor: theme.palette.primary.main,
                                      color: 'white',
                                      borderRadius: '50%',
                                      width: 16,
                                      height: 16,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      fontWeight: 'bold',
                                      marginLeft: '8px',
                                      fontSize: '10px'
                                    }}
                                  >
                                    {filter[item.name]?.length}
                                  </Box>
                                </Box>
                              </Box>
                            )}
                          </Box>

                          <Autocomplete
                            freeSolo
                            multiple={item.name !== 'email_type'}
                            popupIcon={<FaChevronDown size={14} color={theme.palette.primary.primaryText} />}
                            noOptionsText='No options found'
                            forcePopupIcon
                            // multiple
                            id='checkboxes-tags-demo'
                            sx={{
                              width: '100%',
                              '& .MuiOutlinedInput-root': {
                                borderRadius: '0',
                                padding: '0',
                                overflow: 'hidden'
                              },

                              '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall': { pl: 0 },
                              '& .MuiOutlinedInput-root.MuiInputBase-sizeSmall .MuiAutocomplete-input': {
                                pl: '3px'
                              },
                              '& .MuiOutlinedInput-root .MuiOutlinedInput-notchedOutline': {
                                border: 'none'
                              },
                              '& .MuiOutlinedInput-root .MuiAutocomplete-endAdornment': {
                                top: 'calc(50% - 14px)',
                                right: 0
                              }
                            }}
                            options={handlingDropDown(item)}
                            disableCloseOnSelect
                            getOptionLabel={(option) => option.label || option}
                            renderOption={(props, option, { selected, inputValue }) => {
                              return (
                                <>
                                  {item.name === 'company_name'
                                    ? (
                                      <Button variant='text' onClick={handleClickOpen} fullWidth>
                                        {' '}
                                        Upload CSV{' '}
                                      </Button>
                                    )
                                    : (
                                      <li
                                        style={{
                                          display: 'flex',
                                          justifyContent: 'flex-start',
                                          alignItems: 'center',
                                          px: 0
                                        }}
                                        {...props}
                                      >
                                        {item.name === 'email_type'
                                          ? (
                                            <Radio checked={inputValue === option} />
                                          )
                                          : (
                                            <Checkbox
                                              icon={checkboxOfIcon}
                                              checkedIcon={checkboxOnIcon}
                                              style={{ marginRight: 8 }}
                                              checked={
                                                item.name === 'revenue'
                                                  ? filter.revenue?.includes(option.value)
                                                  : item.name === 'department'
                                                    ? filter.department?.some(
                                                      (department) =>
                                                        department === option.value ||
                                                        department.children?.includes(option.value)
                                                    )
                                                    : item.name === 'job_change_range_days' &&
                                                      filter.job_change_range_days
                                                      ? filter.job_change_range_days.includes(option.value)
                                                      : selected
                                              }
                                            />
                                          )}
                                        <Typography
                                          sx={{
                                            fontSize: '13px',
                                            fontWeight: 500,
                                            lineHeight: '16px',
                                            color: `${theme.palette.primary.primaryText}`
                                          }}
                                        >
                                          {(option?.label || option) &&
                                            (option?.label
                                              ? option.label
                                                .split(' ')
                                                .map(
                                                  (word) =>
                                                    word?.charAt(0).toUpperCase() + word?.slice(1).toLowerCase()
                                                )
                                                .join(' ')
                                              : option
                                                .split(' ')
                                                .map(
                                                  (word) =>
                                                    word?.replace(/,/g, ' - ').charAt(0).toUpperCase() +
                                                    word?.replace(/,/g, ' - ').slice(1).toLowerCase()
                                                )
                                                .join(' '))}
                                        </Typography>
                                      </li>
                                    )}
                                </>
                              )
                            }}
                            renderTags={(value, getTagProps) => (
                              <Box
                                sx={{
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  maxWidth: '100%',
                                  fontSize: '14px',
                                  fontWeight: 700,
                                  lineHeight: '18px',
                                  letterSpacing: '0px',
                                  color: `${theme.palette.primary.primaryText}`,
                                  marginTop: '-3px',
                                  height: 'auto',
                                  marginLeft: '16px'
                                }}
                              >
                                {/* {value
                  .map((v) => item.menuItems.find((m) => m.value === v.value)?.label ?? v)
                  .join(", ")}  */}
                                {/* {value.length > 0
                    ? value
                      .map((v) => item.menuItems.find((m) => m.value === v.value)?.label ?? v)
                      .join(", ")
                    : "No items selected"} */}
                              </Box>
                            )}
                            renderInput={(params) => (
                              <form autoComplete='new-password' sx={{ width: '100%' }}>
                                <Box
                                  sx={{
                                    position: 'relative',
                                    width: '100%'
                                  }}
                                >
                                  <TextField
                                    {...params}
                                    placeholder={item.label}
                                    inputRef={inputRef}
                                    onKeyDown={(e) => {
                                      let inputValue = e.target?.value.trim()

                                      if (e.keycode === '13' && inputValue) {
                                        inputValue = capitalizeFirstLetter(inputValue)

                                        // Add the user input as a chip if it's not in the list
                                        if (!filter[item?.name]?.includes(inputValue)) {
                                          handleAutocompleteChange(item?.name, [
                                            ...(filter[item?.name] || []),
                                            inputValue
                                          ])
                                        }

                                        // Prevent default form submission if inside a form
                                        e.preventDefault()

                                        // Clear the input field
                                        e.target.value = ''
                                      }

                            }}
                            variant='outlined'
                            sx={{
                              maxHeight: 40,
                              width: '100%',
                              backgroundColor: 'white',
                              '& div': {
                                pl: '3px',

                                        '& .MuiAutocomplete-endAdornment': {
                                          right: 0,
                                          top: 0,
                                          '& .MuiSvgIcon-root': {
                                            width: '15px',
                                            height: '15px',
                                            marginRight: 3
                                          }
                                        }
                                      },
                                      '& div fieldset': { borderRadius: '8px', border: 'none' },
                                      '& div input': {
                                        width: '100%',
                                        overflow: 'hidden',
                                        fontSize: '13px',
                                        fontWeight: 400,
                                        lineHeight: '16px',
                                        letterSpacing: '0em',
                                        '&::placeholder': {
                                          fontWeight: filter[item.name]?.length > 0 ? '500' : '700',
                                          fontSize:
                                            filter[item.name]?.length > 0
                                              ? '13px'
                                              : isSmallScreen
                                                ? '10px'
                                                : '14px',
                                          color:
                                            filter[item.name]?.length > 0
                                              ? theme.palette.grey[400]
                                              : `${theme.palette.primary.primaryText}`
                                        },
                                        '&:focus::placeholder': {
                                          fontWeight: '500',
                                          color: theme.palette.grey[400]
                                        }
                                      },
                                      '& label': {
                                        fontSize: '14px',
                                        fontWeight: 700,
                                        lineHeight: '18px',
                                        letterSpacing: '0px',
                                        color: `${theme.palette.primary.primaryText}`
                                      },
                                      '& .MuiInputBase-input::placeholder': {
                                        color: '#101828',
                                        opacity: 1,
                                        fontWeight: 'bold'
                                      }
                                    }}
                                    size='small'
                                    name='location'
                                  />
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      right: 1,
                                      top: '50%',
                                      transform: 'translateY(-50%)',
                                      cursor: 'pointer',
                                      marginRight: filter[item.name]?.length > 1 ? 1 : 0
                                    }}
                                    onClick={() => {
                                      inputRef.current.focus()
                                    }}
                                  />
                                </Box>
                              </form>
                            )}
                            value={item === 'revenue' ? revenueFilterValue : filter[item.name] ?? []}
                            onChange={(event, value) => handleAutocompleteChange(item?.name, value)}
                            componentsProps={{
                              popper: {
                                style: {
                                  width: '350px',
                                  border: `1px solid ${theme.palette.grey[300]}`,
                                  borderRadius: '8px'
                                },
                                sx: {
                                  '& .MuiAutocomplete-paper': {
                                    '& .MuiAutocomplete-noOptions': {
                                      fontSize: '14px',
                                      fontWeight: 500,
                                      lineHeight: '18px',
                                      letterSpacing: '0px',
                                      color: theme.palette.grey[500]
                                    },
                                    '& .MuiAutocomplete-listbox': {
                                      '&::-webkit-scrollbar': {
                                        width: '10px'
                                      },

                                      '&::-webkit-scrollbar-track': {
                                        borderRadius: '60px'
                                      },

                                      '&::-webkit-scrollbar-thumb': {
                                        backgroundColor: '#E4E4E5',
                                        borderRadius: '10px',
                                        border: '4px solid rgba(0, 0, 0, 0)',
                                        backgroundClip: 'padding-box'
                                      },

                                      '&::-webkit-scrollbar-thumb:hover': {
                                        backgroundColor: '#d5d5d5'
                                      }
                                    }
                                  }
                                }
                              }
                            }}
                          />
                          <Box
                            sx={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              flexDirection: 'column',
                              gap: 0.5,
                              width: '100%',
                              overflow: 'auto'
                            }}
                          >
                            {filter[item.name]?.length > 0 && (
                              <Grid container spacing={1} sx={{ width: '100%', padding: '10px' }}>
                                {filter[item.name]
                                  .slice(0, showMore ? filter[item.name].length : 4)
                                  .map((value, index) => (
                                    <Grid item xs={6} key={index}>
                                      <Chip
                                        label={
                                          value?.label
                                            ? value?.label.charAt(0).toUpperCase() + value?.label.slice(1)
                                            : value?.charAt(0).toUpperCase() +
                                            value?.replace(/,/g, ' - ').slice(1)
                                        }
                                        onDelete={() =>
                                          handleAutocompleteChange(
                                            item?.name,
                                            filter[item.name].filter((v) => v !== value)
                                          )}
                                        sx={{
                                          backgroundColor: theme.palette.primary.light,
                                          color: `${theme.palette.primary.primaryText}`,
                                          fontWeight: 'bold',
                                          width: '100%'
                                        }}
                                      />
                                    </Grid>
                                  ))}
                                {filter[item.name]?.length > 4 && (
                                  <Grid item xs={12} container justifyContent='center'>
                                    <Button
                                      onClick={() => setShowMore(!showMore)}
                                      sx={{ marginTop: '10px', textTransform: 'none' }}
                                    >
                                      {showMore ? 'Show Less' : 'Show More'}
                                    </Button>
                                  </Grid>
                                )}
                              </Grid>
                            )}
                          </Box>
                        </>
                      )
          ) : item.name === 'km' ? (
            <div style={{ width: '100%' }}>
              <Slider
                aria-label='Temperature'
                defaultValue={0}
                getAriaValueText={valuetext}
                valueLabelDisplay='auto'
                step={40}
                marks={item.menuItems}
                min={0}
                max={160}
              />
            </div>
          ) : item.name === 'include_past' ? (
            filter.employer
              ? (
                <FormControlLabel
                  sx={{
                    mx: 0,
                    width: '100%',
                    '& .MuiFormControlLabel-label': {
                      color: `${theme.palette.primary.primaryText}`,
                      fontWeight: '700',
                      fontSize: isSmallScreen ? '10px' : '14px'
                    },
                    '& .MuiSwitch-root': {
                      ml: 0
                    }
                  }}
                  control={
                    <Switch checked={state.include_past} onChange={handleChange} name='include_past' />
                  }
                  label={item.label}
                />
              )
              : (
                <></>
              )
          ) : (
            <TextField
              placeholder={focusedFields[index] ? item.placeHolder : item.label}
              variant='outlined'
              onFocus={() => handleFocus(index)}
              onBlur={() => handleBlur(index)}
              sx={{
                backgroundColor: 'white',
                '& div': { pl: 0 },
                '& div fieldset': { borderRadius: '8px', border: 'none' },
                '& div input': {
                  pl: '3px',
                  fontSize: '13px',
                  fontWeight: 400,
                  lineHeight: '16px',
                  letterSpacing: '0em',
                  '&::placeholder': {
                    color: `${theme.palette.primary.primaryText}`,
                    fontWeight: '700',
                    fontSize: isSmallScreen ? '10px' : '14px'
                  },
                  '&:focus::placeholder': {
                    fontWeight: '500',
                    color: theme.palette.grey[400]
                  }
                },
                '& label': {
                  fontSize: '14px',
                  fontWeight: 700,
                  lineHeight: '18px',
                  letterSpacing: '0px',
                  color: `${theme.palette.primary.primaryText}`
                },
                '& .MuiInputBase-input::placeholder': {
                  color: '#101828', // Change this to your desired color
                  opacity: 1, // Ensure the opacity is 1 for consistent color visibility
                  fontWeight: 'bold'
                }
              }}
              size='small'
              value={(filter[item.name] && filter[item.name][0]) || ''}
              onChange={(event) => handleInputChange(item.name, event.target.value)}
              onKeyDown={onKeyDown}
            />
          )}
        {/* {item.select && (
        <IconButton
          onClick={() => {
            if (open !== "" && open === item.name) {
              setOpen("");
            } else {
              setOpen(item.name);
            }
          }}
        >
          {item.name === open ? (
            <FaChevronUp size={14} color="#28287B" /> // size={14} color="#28287B"
          ) : (
            <FaChevronDown size={14} color="#28287B" />
          )}
        </IconButton>
      )} */}
        {item.name === 'company_name' && (
          <Dialog open={openDialog} onClose={handleClose}>
            <DialogTitle>Upload CSV of company list</DialogTitle>
            <DialogContent>
              <CsvImport filter onChange={onChange} setOpenModal={setOpenDialog} />
            </DialogContent>
          </Dialog>
        )}
      </Box>
    </React.Fragment>
  ))
}

export default FilterBlock
