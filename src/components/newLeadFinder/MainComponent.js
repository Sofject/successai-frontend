/* eslint-disable */
import {
  Box, Button, Checkbox, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, TextField, Paper, TableBody,
  TableCell, TableContainer, TableRow, TableHead, Typography, CircularProgress, Tooltip, useTheme, useMediaQuery,
  Table, FormControlLabel, LinearProgress,
} from '@mui/material'
import { useState, useEffect, useRef, useCallback, forwardRef, useImperativeHandle } from 'react'
import { debounce } from 'lodash'
import { useGridApiRef } from '@mui/x-data-grid'
import {
  useAddLeadsToCampaignMutation, useAddLeadsToListMutation, useCreateSavedSearchMutation, useFindLeadsMutation, useFindCompaniesMutation,
  useGetSearchesQuery, useLazyGetAllSavedSearchesQuery, useLookupLeadsMutation, useLookupCompanyMutation, useUpdateSearchMutation,
  useGetDownloadFileMutation, useGetDownloadCompanyFileMutation, useGetLeadsUsageQuery, useChangeDownloadCsvResultsMutation,
  useLeadsConfirmationMutation, useGetSaveFilesMutation, useGetSaveCompanyFilesMutation, useGetCompanyIntentMutation
} from 'src/services/leads-service.js'
import { useBillingUsageQuery } from 'src/services/billing-service.js'
import { downloadCsv, filterObject, downloadCsvWithSignedURL } from 'src/utils/util.js'
import SavedSearchDrawer from 'src/components/leadsFinder/SavedSearchDrawer.js'
import { Close, DownloadOutlined, VisibilityOutlined } from "@mui/icons-material";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import { useLocation, useNavigate } from "react-router-dom";
import { EACloseIcon } from "src/assets/emailAccounts/EACloseIcon.js";
import { useGetCampaignsQuery } from "src/services/campaign-service.js";
import { useGetListsQuery, useGetListLeadsQuery } from "src/services/lists-service.js";
import { toast } from "react-hot-toast";
import moment from "moment-timezone";
import useUserVerifyCheck from "src/hooks/use-user-verify";
import VerifyEmailAddressPage from "../../components/auth/verifyEmailAddress.js";
import { useDispatch, useSelector } from "react-redux";
import { setSeachData, resetSaveSearchTrigger } from "../../store/reducers/search.js";
import CsvImport from "src/components/leadsFinder/enrichment/CsvImport.js";
import GoogleSheetImport from "src/components/settings/GoogleSheetImport.js";
import { ArrowRight } from "src/assets/general/ArrowRight";
import { ArrowLeftIconBlue } from "src/assets/emailAccounts/connect/ArrowLeftIconBlue";
import { BulkUploadIcon } from "src/assets/campaignDetailsLeads/BulkUploadIcon";
import { Google } from "src/assets/Google";
import InfoIcon from "@mui/icons-material/Info";
import { useAuth } from "src/auth/auth.js";
import { useGetMeAndWorkspaceQuery } from "src/services/user-service.js";
import { OffCheckboxCustomIcon } from "src/assets/general/OffCheckboxCustomIcon.js";
import { OnCheckboxCustomIcon } from "src/assets/general/OnCheckboxCustomIcon.js";
import { v4 as uuidv4 } from "uuid";
import useUserVerification from 'src/hooks/useUserVerification'
import Pagination from 'src/components/Pagination.js'
import SimpleBarChartDialog from 'src/components/SimpleBarChartDialog.js'
import { alpha } from '@mui/material/styles'
import ExportCsvDialog from 'src/components/leadsFinder/ExportCsvDialog.js'
import LeadDetailModal from 'src/components/leadsFinder/LeadDetailModal.js'
import AddToCampaignDialog from 'src/components/leadsFinder/AddToCampaignDialog.js'
import ListDetailModal from 'src/components/leadsList/ListDetailModal.js'
import FilterDescriptionComponent from './FilterDescriptionComponent.js'
import MasterListLeadsTab from './MasterListLeadsTab.js'
import MainDataGridComponent from './MainDataGridComponent.js'
import DataGridHeader from './DataGridHeader.js'
import { buildQueryParams, calculateEstimatedTime, formatDurations, useStyles } from '@utils/LeadFinderUtils.js'
import { LeadInfo } from './LeadInfo.js'
import { skillsArray } from '@utils/constant.js'
import { scrollBarStyle } from '@utils/leadFinderStyleUtils.js'
import SearchIcon from "@mui/icons-material/Search";

const MainComponent = forwardRef(({
  prevFilter,
  setPrevFilter,
  paginationModel,
  setPaginationModel,
  newTabPagination,
  setNewTabPagination,
  masterPaginationModel,
  setMasterPaginationModel,
  isLoadingSingleLead,
  leadId,
  isLoadingSingleCompany,
  companyId,
  searchQuery,
  companySearchQuery,
  onOpenMobileFilterDrawer, 
  isMobile
}, ref) => {
  const classes = useStyles();
  const theme = useTheme();
  const dispatch = useDispatch();
  const shouldUnmask = Boolean(leadId || companyId || searchQuery || companySearchQuery);
  const isInitialRender = useRef(true);
  const savedSearchDrawerRef = useRef(null);
  const serachDataFromRedux = useSelector((state) => state?.search);
  const [listType] = useState("email");
  const [isImportLeadsDialogOpen, setIsImportLeadsDialogOpen] = useState(false);
  const [workspaceId, setWorkspaceId] = useState();
  const currentWorkspace = useSelector((state) => state.workspace);
  const [timezone, setTimezone] = useState("");
  const [relevanceToggle, setRelevanceToggle] = useState(null);
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [descendingOpen, setDescendingOpen] = useState(false);
  const [toggleButton, setToggleButton] = useState(null);
  const [shouldFetch, setShouldFetch] = useState(true);
  const { total, selectedRows, selectedCompanyRows, leads, companies, filter, companyFilter, companiesTotal,
    alignment, shouldTrigger,isSearching,
  } = serachDataFromRedux || {}
  const [leadCreditDialogOpen, setLeadCreditDialogOpen] = useState(false)
  const [leadCreditTab, setLeadCreditTab] = useState('')
  const [downloadFiles, setDownloadFiles] = useState([])
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(50)
  const [totalFiles, setTotalFiles] = useState(0)
  const [totalPages, setTotalPages] = useState(0)
  const [selectedFileId, setSelectedFileId] = useState(null)
  const [refresh, setRefresh] = useState(false)
  const [getSaveFiles, { isLoading: isDownloadFilesLoading }] = useGetSaveFilesMutation()
  const [getDownloadFile, { isLoading: isDownloadCSVLoading }] = useGetDownloadFileMutation()
  const [getSavedCompanyFiles, { isLoading: isGetSavedCompanyFilesLoading }] = useGetSaveCompanyFilesMutation()
  const [getDownloadCompanyFile, { isLoading: isGetDownloadCompanyFileLoading }] = useGetDownloadCompanyFileMutation()
  const isFilesFetching = alignment === 'Companies' ? isGetSavedCompanyFilesLoading : isDownloadFilesLoading;
  const isFileDownloading = alignment === 'Companies' ? isGetDownloadCompanyFileLoading : isDownloadCSVLoading;
  const [isLeadDetailDrawerOpen, setIsLeadDetailDrawerOpen] = useState(false);
  const [activeStep, setActiveStep] = useState(0)
  const [setLeadCreated] = useState(false)
  const [setSnackbarOpen] = useState(false)
  const [setSnackbarMsg] = useState('')
  const leadFinder = true
  const isCompanyTab = alignment === "Companies";
  let usedLeads = (leads || []).filter((row) => row?.company_id || row?.id);
  let usedFilter = filter;
  let usedTotal = total;
  const [rowClickedId, setRowClickedId] = useState(null);
  const [findLeads, { isLoading: isFindLeadsLoading }] = useFindLeadsMutation();
  const [searchAfter, setSearchAfter] = useState(null);
  const [findCompanies, { isLoading: isfindCompaniesLoading }] = useFindCompaniesMutation();
  const { data: searches } = useGetSearchesQuery({ alignment });
  const { data: campaigns } = useGetCampaignsQuery({ unibox: true, option: true, workspaceId });
  const campaignsList = campaigns?.updatedEmail?.map((e) => e) || [];
  const [changeDownloadCsvResults] = useChangeDownloadCsvResultsMutation();
  const closedCount = Array.isArray(downloadFiles) ? downloadFiles.filter((file) => !file.isOpen).length : 0;
  const { data: usage, isLoading: isLoadingUsage, refetch: refetchUsage } = useBillingUsageQuery();
  const { data: leadUsage, refetch: refetchLeadUsage } = useGetLeadsUsageQuery();
  const [currentResults, setCurrentResults] = useState(false);
  const [filterCount, setFilterCount] = useState(0);

  useEffect(() => {
    const count = Object.keys(filterObject(usedFilter)).length;
    setFilterCount(count);
  }, [usedFilter, companyFilter]);
  const companyFilterCount = Object.keys(filterObject(companyFilter)).length;

  // Auto-open lead detail drawer when single lead is loaded via URL parameter
  useEffect(() => {
    if (leadId && !isLoadingSingleLead && usedLeads.length > 0 && !isLeadDetailDrawerOpen) {
      const singleLead = usedLeads[0];
      const leadIdToSet = alignment === "Companies" ? singleLead.company_id : singleLead.id;
      if (leadIdToSet && leadIdToSet !== rowClickedId) {
        setRowClickedId(leadIdToSet);
        setIsLeadDetailDrawerOpen(true);
      }
    }
  }, [leadId, isLoadingSingleLead, usedLeads, alignment, isLeadDetailDrawerOpen, rowClickedId]);

  // Auto-open company detail drawer when single company is loaded via URL parameter
  useEffect(() => {
    if (companyId && !isLoadingSingleCompany && usedLeads.length > 0 && !isLeadDetailDrawerOpen && alignment === "Companies") {
      const singleCompany = usedLeads[0];
      const companyIdToSet = singleCompany.company_id;
      if (companyIdToSet && companyIdToSet !== rowClickedId) {
        setRowClickedId(companyIdToSet);
        setIsLeadDetailDrawerOpen(true);
      }
    }
  }, [companyId, isLoadingSingleCompany, usedLeads, alignment, isLeadDetailDrawerOpen, rowClickedId]);

  const prevCount = Object.keys(filterObject(prevFilter)).length;
  const [openDialog, setOpenDialog] = useState(false);
  const [verifyLeads, setVerifyLeads] = useState(false);
  const [openListDialog, setOpenListDialog] = useState(false);
  const [listId, setListId] = useState(null);
  const [phoneNumber, setPhoneNumber] = useState(false);
  // eslint-disable-next-line
  const [batchIdForDownload, setBatchIdForDownload] = useState(null);
  const [leadDuplicate, setLeadDuplicate] = useState(true);
  const [alreadyExist, setAlreadyExist] = useState(0);
  const [{ isLoading: isConfirmingLeads }] = useLeadsConfirmationMutation();
  const [masterListId, setMasterListId] = useState(null);
  const [masterListLeads, setMasterListLeads] = useState([]);
  const [activeSavedTab, setActiveSavedTab] = useState("all");
  const [isFetchingMasterLeads, setIsFetchingMasterLeads] = useState(false);
  const [currentQueryHash, setCurrentQueryHash] = useState(null);
  const [currentQueryHashName, setCurrentQueryHashName] = useState(null);
  const [searchId, setSearchId] = useState(null);
  const [searchName, setSearchName] = useState("");
  const [isSavedSearchDialogOpen, setIsSavedSearchDialogOpen] = useState(false);
  const [createSavedSearch, { isLoading: isCreatingSavedSearch }] = useCreateSavedSearchMutation();
  const [updateSearch, { isLoading: isUpdatingSearch }] = useUpdateSearchMutation();
  const isSavingSearch = isCreatingSavedSearch || isUpdatingSearch;
  // Removed state-based drawer control - using ref pattern instead
  const [ triggerGetAllSavedSearches, { data: savedSearches }] = useLazyGetAllSavedSearchesQuery();
  const [dailogType, setDailogType] = useState("");
  const [addLeadsToList] = useAddLeadsToListMutation();
  const [lookupLeads] = useLookupLeadsMutation()
  const [lookupCompany] = useLookupCompanyMutation()
  const { verified, setVerified } = useUserVerifyCheck({ lead: true });
  const [lastErrorToast, setLastErrorToast] = useState(null);
  const [selectFirstResults, setSelectFirstResults] = useState(1);
  const [selectLastResults, setSelectLastResults] = useState(25);
  const [selectMenuDropdown, setSelectMenuDropdown] = useState({
    selectPage: false,
    selectAll: false,
    selectFirst: false,
  });
  const [selectedCampaign, setSelectedCampaign] = useState(null);
  // eslint-disable-next-line
  const [isCampaign, setIsCampaign] = useState(false);
  const [isAddToCampaignDialogOpen, setIsAddToCampaignDialogOpen] = useState(false);
  const [addToCampaignConfirmation, setAddToCampaignConfirmation] = useState(false);
  const navigate = useNavigate();
  const [addLeadsToCampaign] = useAddLeadsToCampaignMutation();
  const location = useLocation();
  const { campaignId } = location.state || {};
  const { isAppSumoUser: userVerifiedStatus } = useUserVerification();
  const [itemCountStatus, setItemCountStatus] = useState(true);// eslint-disable-next-line no-unused-vars
  const { canEdit } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [hoveredScore, setHoveredScore] = useState(null);
  const [intentGraphLoading, setIntentGraphLoading] = useState(false);
  const [hoveredDate, setHoveredDate] = useState(null);
  const [hoveredRow, setHoveredRow] = useState(null);
  const [lastRequestParams, setLastRequestParams] = useState({
    domain: null,
    topicsArray: [],
    data: null,
  });
  
  const [getCompanyIntent, { isLoading: isCompanyIntentLoading }] = useGetCompanyIntentMutation();
  
  const [formattedNumber, setFormattedNumber] = useState(0);
  const leadsCredits = usage?.leadsCredits;
  const dailyLeadLimit = usage?.dailyLeadLimit;
  const phoneNumberLimit = usage?.leadsPhoneNumberExportsPerMonth;
  const bounceCredits = usage?.bounceCredit;
  const activeLeads = usage?.activeLeads - usage?.usedActiveLeads;
  const groupedByDate = {};

  const dataGridStyles = {
    width: "100%",
    "& .MuiDataGrid-columnSeparator": { display: "none" },
    "& .MuiDataGrid-virtualScroller": { marginTop: "-2px" },
    "& .MuiDataGrid-virtualScroller::-webkit-scrollbar": {
      width: "6px",
      height: "6px",
    },
    "& .MuiDataGrid-virtualScroller::-webkit-scrollbar-track": {
    },
    "& .MuiDataGrid-virtualScroller::-webkit-scrollbar-thumb": {
      backgroundColor: theme.palette.grey[300],
    },
    "& .MuiDataGrid-virtualScroller::-webkit-scrollbar-thumb:hover": {
      background: theme.palette.grey[400],
    },
    "& .MuiList-root.MuiMenu-list": {
      width: "100px",
    },
  };

  const getActiveSelectedRows = () => {
    return alignment === 'Companies' ? selectedCompanyRows : selectedRows;
  };

  const handleClickToggleButton = (event) => {
    setToggleButton(event.currentTarget);
  };

  const handleCloseToggleButton = () => {
    setToggleButton(null);
  };
  const handleClickRelevanceButton = (event) => {
    setRelevanceToggle(event.currentTarget);
  };

  const handleCloseRelevance = () => {
    setRelevanceToggle(null);
  };

  const handleLimitChange = (event) => {
    setLimit(event.target.value);
    setPage(1);
  };
  const offset = (page - 1) * limit;

  const fetchFiles = async (customAlignment) => {
    const activeAlignment = customAlignment ?? alignment;
    try {
      const files = activeAlignment === 'Companies' ? await getSavedCompanyFiles({ limit, offset }) : await getSaveFiles({ limit, offset })
      setDownloadFiles(files?.data?.docs)
      setTotalFiles(files?.data?.total)
      setTotalPages(files?.data?.pagingCounter)
    } catch (error) {
      console.error("Error fetching files:", error);
    }
  };

  useEffect(() => {
    if (shouldFetch) {
      fetchFiles();
    }
  }, [page, limit, refresh]);

  const handleRefresh = useCallback(() => {
    if (!page === 1) return;
    setRefresh(prev => !prev);
  }, []);

  const closeCreditModal = () => {
    setLeadCreditDialogOpen(false);
    refetchUsage();
    setShouldFetch(false);
    setLeadCreditTab("");
    setPage(1);
    setLimit(50);
    setTimeout(() => setShouldFetch(true), 0);
  };

  useEffect(() => {
    if (currentWorkspace) {
      setWorkspaceId(currentWorkspace?._id);

      const userTimezone = currentWorkspace?.timezone?.split(" ")[0];

      if (userTimezone) {
        setTimezone(userTimezone);
      }
    }
  }, [currentWorkspace]);

  const handleClickOpenImportLeadsDialog = () => {
    setIsImportLeadsDialogOpen(true);
  };

  const handleCloseOpenImportLeadsDialog = () => {
    setIsImportLeadsDialogOpen(false);
    setActiveStep(0);
  };

  const onLeadsCreate = (createdLeads) => {
    if (createdLeads) setLeadCreated(true)
    setActiveStep(0)
    setIsImportLeadsDialogOpen(false)
  }

  if (isCompanyTab) {
    usedLeads = (companies || []).filter((row) => row?.company_id || row?.id);
    usedFilter = companyFilter;
    usedTotal = companiesTotal;
  }

  useEffect(() => {
    if (currentResults === true) {
      refetchUsage();
    }
  }, [currentResults]);

  useEffect(() => {
    refetchUsage();
    refetchLeadUsage();
  }, [refetchUsage, refetchLeadUsage]);

  const {
    data: listsData,
    isLoading: listsLoading,
  } = useGetListsQuery({
    workspaceId,
    masterList: true,
    alignment: alignment,
  }, {
    skip: !workspaceId
  });

  useEffect(() => {
    if (listsData?.docs) {
      const master = listsData.docs.find((list) => list.masterLists === true);
      if (master) {
        setMasterListId(master._id);
      }
    }
  }, [listsData, alignment]);

  useEffect(() => {
    if (activeSavedTab === "new") {
      setSearchAfter(null);
      setNewTabPagination({ page: 0, pageSize: 25 });
    }
  }, [activeSavedTab]);
  const handleNewTabPaginationChange = (newPagination) => {
    setNewTabPagination(newPagination);
    if (newPagination.page === 0 || newPagination.pageSize !== newTabPagination.pageSize) {
      setSearchAfter(null);
    }
  };
  const masterLeadsQueryParams = masterListId
    ? {
      listId: masterListId,
      params: buildQueryParams({
        offset: masterPaginationModel.page * masterPaginationModel.pageSize,
        limit: masterPaginationModel.pageSize,
        ...(currentQueryHash && { queryHash: currentQueryHash })
      }),
    }
    : null;
  const {
    data: fetchedMasterLeads = { docs: [] },
    isLoading: masterLeadsLoading,
    refetch: refetchMasterLeads,
  } = useGetListLeadsQuery(masterLeadsQueryParams, {
    skip: !masterListId || activeSavedTab !== "saved",
  });

  useEffect(() => {
    if (fetchedMasterLeads?.docs && activeSavedTab === "saved") {
      setMasterListLeads(fetchedMasterLeads);
    }
  }, [fetchedMasterLeads, activeSavedTab]);

  useEffect(() => {
    if (activeSavedTab === "saved" && masterListId) {
      setIsFetchingMasterLeads(true);
      refetchMasterLeads().finally(() => setIsFetchingMasterLeads(false));
    }
  }, [activeSavedTab, masterListId]);

  useEffect(() => {
    if (filterCount > 0) {
      setActiveSavedTab("all");
    } else if (filterCount === 0) {
      setPrevFilter({});
    }
  }, [filterCount]);

  const handleEmployeesSearchClick = (params) => {
    const validLinks = [params?.row?.primary_domain, params?.row?.name].filter(
      (value) => value && value !== "null" && value !== "undefined"
    );
    dispatch(
      setSeachData({
        ...serachDataFromRedux,
        leads: [],
        filter: {
          link: validLinks,
        },
        shouldTrigger: true,
        selectedRows: true,
        alignment: 'People'
      })
    );
  };

  const delayedSearch = debounce(async () => {
    try {
      setPrevFilter(usedFilter);
      if (!usedFilter && activeSavedTab !== "new") {
        if (alignment === "People") {
          dispatch(
            setSeachData({
              ...serachDataFromRedux,
              total: 0,
              leads: [],
            })
          );
        } else if (alignment === "Companies") {
          dispatch(
            setSeachData({
              ...serachDataFromRedux,
              total: 0,
              companies: [],
            })
          );
        }
        return;
      }

      const isNewTab = activeSavedTab === "new";
      const currentPagination = isNewTab ? newTabPagination : paginationModel;

      if (alignment === "People") {
        if (usedFilter?.LinkedIn && usedFilter?.LinkedIn?.length > 0) {
          const linkedinUrl = usedFilter?.LinkedIn[0];
          const isLinkedInUrlValid = linkedinUrl.includes("linkedin.com");
          if (!isLinkedInUrlValid) {
            toast.error("Only LinkedIn URLs are accepted.");
            return;
          }
        }
        const { skills = [] } = usedFilter;
        if (skills.length > 0) {
          const isUnique = skills.some((keyword) => !skillsArray.includes(keyword));
          if (!isUnique) {
            toast.error("Please enter a unique keyword that is not already in the list");
            return;
          }
        }

        const requestBody = {
          start: 1,
          page_size: currentPagination.pageSize,
          query: usedFilter,
          ...(isNewTab && { tabType: "new" }),
          ...(isNewTab && searchAfter && { search_after: searchAfter }),
        };

        if (!isNewTab) {
          requestBody.start = currentPagination.page * currentPagination.pageSize + 1;
        }

        const { pagination, people } = await findLeads(requestBody).unwrap();

        window.Intercom("trackEvent", "Leads searched");

        if (isNewTab && pagination.search_after) {
          setSearchAfter(pagination.search_after);
        }

        dispatch(
          setSeachData({
            ...serachDataFromRedux,
            total: pagination.total_entries,
            leads: people,
            shouldTrigger: false,
            isSearching: false,
          })
        );
      } else if (alignment === "Companies") {
        if (usedFilter?.linkedin_url && usedFilter?.linkedin_url?.length > 0) {
          const linkedinUrl = usedFilter.linkedin_url[0];
          const isLinkedInUrlValid = linkedinUrl.includes("linkedin.com");
          if (!isLinkedInUrlValid) {
            toast.error("Only LinkedIn URLs are accepted.");
            return;
          }
        }
        if (usedFilter?.founded_year) {
          const foundedYear = Number(usedFilter?.founded_year);
          const isValidFoundedYear =
            !isNaN(foundedYear) && foundedYear >= 1000 && foundedYear <= new Date().getFullYear();
          if (!isValidFoundedYear) {
            toast.error("Please enter a valid founded year.");
            return;
          }
        }

        const requestBody = {
          start: 1,
          page_size: currentPagination.pageSize,
          query: usedFilter,
          ...(isNewTab && { tabType: "new" }),
          ...(isNewTab && searchAfter && { search_after: searchAfter }),
        };

        if (!isNewTab) {
          requestBody.start = currentPagination.page + 1;
        }

        const { pagination, companies } = await findCompanies(requestBody).unwrap();

        window.Intercom("trackEvent", "Leads searched");

        if (isNewTab && pagination.search_after) {
          setSearchAfter(pagination.search_after);
        }

        dispatch(
          setSeachData({
            ...serachDataFromRedux,
            companiesTotal: pagination.total_entries,
            companies,
            shouldTrigger: false,
            isSearching: false,
          })
        );
      } else {
        dispatch(
          setSeachData({
            ...serachDataFromRedux,
            shouldTrigger: false,
          })
        );
      }
    } catch (error) {
       dispatch(
        setSeachData({
          ...serachDataFromRedux,
          isSearching: false,
          shouldTrigger: false,
        })
      );
      if (error.data.error.message && error.data.error.message === "Email not verified!") {
        toast.error(error.data.error.message);
        setVerified("unverified");
      }
    }
  }, 1500);

  useImperativeHandle(ref, () => ({
    triggerSearch: handleSearch
  }));

  const handleSearch = () => {
    setPaginationModel({ page: 0, pageSize: 25 })
    setNewTabPagination({ page: 0, pageSize: 25 })
    setMasterPaginationModel({ page: 0, pageSize: 25 })
    delayedSearch()
  };

  useEffect(() => {
    if (isInitialRender.current) {
      isInitialRender.current = false;
      return;
    }
    if (activeSavedTab === "new") {
      if (newTabPagination.page === 0) {
        setSearchAfter(null);
      }
      delayedSearch();
    } else {
      delayedSearch();
    }

    return () => {
      delayedSearch.cancel();
    };
  }, [paginationModel, newTabPagination, activeSavedTab]);

  useEffect(() => {
    const footer = document.getElementsByClassName("MuiTablePagination-displayedRows")[0];
    if (footer) {
      const prefix = footer?.textContent?.split("of ")?.[0];
      const suffix = footer?.textContent?.split("of ")?.[1];

      if (suffix) {
        const cleanText = suffix.replace(/[,]/g, "");

        const value = new Intl.NumberFormat("en-US").format(Number(cleanText));

        footer.innerText = `${prefix} of ${value}`;
      }
    }
  }, []);

  const handleConfirmDownload = () => {
    setOpenDialog(true);
  };

  const handleConfirmListDownload = () => {
    setOpenListDialog(true);
  };
  const handleCloseDialog = () => {
    setOpenDialog(false);
  };

  const handleCloseListDialog = () => {
    setOpenListDialog(false);
  };

  useEffect(() => {
    if (shouldTrigger) {
      delayedSearch();
    }
  }, [shouldTrigger]);

  // Listen for save search trigger from Filter component
  useEffect(() => {
    if (serachDataFromRedux?.triggerSaveSearch) {
      const searchName = getSearchName().trim();
      setSearchName(searchName);
      setSearchId(null);
      setIsSavedSearchDialogOpen(true);
      // Reset the trigger
      dispatch(resetSaveSearchTrigger());
    }
  }, [serachDataFromRedux?.triggerSaveSearch]);

  const handleLeadDetailDrawerClose = () => {
    setIsLeadDetailDrawerOpen(false);
    
    // Auto-open filter drawer in mobile view when modal closes, but only if user came from a specific lead or company
    if (isMobile && onOpenMobileFilterDrawer && (leadId || companyId)) {
      onOpenMobileFilterDrawer();
    }
  };

  const handleSearchClick = (query) => {
    // The drawer will close itself when a search is selected
    setActiveSavedTab("all");
    console.log("ali", alignment, query);
    dispatch(
      setSeachData({
        ...serachDataFromRedux,
        [alignment === "Companies" ? "companyFilter" : "filter"]: query,
        shouldTrigger: true,
        selectedRows: [],
        alignment,
      })
    );
  };

  const handleShowAllSavedSearchClick = () => {
    savedSearchDrawerRef.current?.openDrawer();
  };

  const getSearchName = () =>
    Object.entries(usedFilter)
      .filter(([key, value]) => key !== 'general_search_types')
      .map(([key, value]) => value)
      .flat()
      .slice(0, 3)
      .join(", ");

  const handleEditSearchClick = (id) => {
    const search = searches.saved.find((s) => s._id === id);
    setSearchName(search.name.trim());
    setSearchId(id);
    setIsSavedSearchDialogOpen(true);
  };

  const doesSearchExist = (name) => {
    return savedSearches?.some(
      (search) => search.name.trim().toLowerCase() === name.trim().toLowerCase()
    );
  };

  const handleSaveSearchDialogSave = async () => {
    if (isSavingSearch) return;
    const trimmedSearchName = searchName.trim();
    try {
      await triggerGetAllSavedSearches();

      if (doesSearchExist(trimmedSearchName)) {
        toast.error("Search already exists with this name");
        return;
      }

      if (searchId) {
        const { message } = await updateSearch({
          id: searchId,
          data: { name: trimmedSearchName },
        }).unwrap();
        toast.success(message);
      } else {
        const { message } = await createSavedSearch({
          name: trimmedSearchName,
          query: usedFilter,
          category: alignment === "People" ? "people" : "company",
        }).unwrap();
        window.Intercom("trackEvent", "Leads saved");
        toast.success(message);

        await triggerGetAllSavedSearches();
        setCurrentResults(true);
      }
    } catch (error) {
      if (error.data?.error?.message === "Search name already exists") {
        toast.error("Search already exists with this name");
      } else {
        toast.error(error.data?.error?.message || "An error occurred");
      }
    } finally {
      if (!doesSearchExist(trimmedSearchName)) {
        setIsSavedSearchDialogOpen(false);
        setCurrentResults(false);
      }
    }
  };

  const handleSaveSearchDialogClose = () => {
    setIsSavedSearchDialogOpen(false);
  };

  const handleAddToListClick = () => {
    setIsAddToCampaignDialogOpen(true);
    setDailogType("list");
  };

  const handleAddToListDialogSave = async () => {
    if (selectedRows.length > leadsCredits) {
      toast.error(`Add to List Leads is larger than Daily Limit ${selectedRows.length}...`);
      return;
    }

    if (verifyLeads && selectedRows.length > bounceCredits) {
      toast.error("Insufficient Lead Verification Credits: Please add more credits");
      return;
    }

    const toastId = toast.loading(`${selectedRows.length} Leads Adding to list`, {
      duration: 3000,
    });
    setIsAddToCampaignDialogOpen(false);
    setDailogType("");

    const selectedLeads = leads.filter((lead) => selectedRows.includes(lead?.id));
    if (!verifyLeads) {
      const limit = 1000;
      const total = selectedLeads.length;
      const batchId = uuidv4();
      for (let i = 0; i < total; i += limit) {
        const start = i;
        const end = i + limit > total ? i + (total % limit) : i + limit;
        const chunk = selectedLeads.slice(start, end);

        try {
          await addLeadsToList({
            listId: selectedCampaign?._id,
            leads: selectedRows,
            checkDuplicates: leadDuplicate,
            workspaceId,
            dataSelected: chunk,
            batchId,
          }).unwrap();

          setSnackbarMsg(`${end} / ${total} leads uploading`);
        } catch (error) {
          console.error("Error processing chunk:", error);
          continue;
        }
      }
    } else {
      try {
        const batchId = uuidv4();
        const { message } = await addLeadsToList({
          listId: selectedCampaign?._id,
          leads: selectedRows,
          checkDuplicates: leadDuplicate,
          workspaceId,
          dataSelected: [],
          batchId,
        }).unwrap();

        toast.success(message, { id: toastId, duration: 2000 });
        window.Intercom("trackEvent", "Leads added to List");
        setCurrentResults(true);
      } catch (error) {
        toast.error(error?.data?.error?.message, { id: toastId, duration: 2000 });
        setCurrentResults(false);
      }
    }
    setSelectedCampaign(null);
  };

  useEffect(() => {
    let requestedLeadCount = 0;
    let getLeadCount = 1;
    if (downloadFiles?.length > 0) {
      requestedLeadCount = downloadFiles[0]?.totalLeads
      getLeadCount = downloadFiles[0]?.dataLength

      if (requestedLeadCount === getLeadCount) {
        setItemCountStatus(false);
      } else {
        setItemCountStatus(true);
      }
    }
  }, [downloadFiles]);

  const handleAddToCampaignClick = () => {
    if (campaignId) {
      handleAddToCampaignDialogSave();
    } else {
      setIsAddToCampaignDialogOpen(true);
      setDailogType("campaign");
    }
    setIsLeadDetailDrawerOpen(false);
  };

  useEffect(() => {
    if (!userVerifiedStatus) {
      setPhoneNumber(true);
    }
  }, [userVerifiedStatus]);

  const handleAddToCampaignDialogSave = async () => {
    if (!phoneNumber && selectedRows.length > leadsCredits) {
      toast.error(`Add to Campaign Leads is larger than ${selectedRows.length}...`);
      return;
    }

    if (selectedRows.length > activeLeads && selectedRows.length > phoneNumberLimit) {
      toast.error("Insufficient Active Contacts Credits: Please add more credits");
      return;
    }
    const range = (selectLastResults ?? 0) - (selectFirstResults ?? 0);

    if (range > activeLeads) {
      toast.error("Insufficient Active Contacts Credits: Please add more credits");
      return;
    }

    if (verifyLeads && selectedRows.length > bounceCredits) {
      toast.error("Insufficient Lead Verification Credits: Please add more credits");
      return;
    }

    if (verifyLeads && range > bounceCredits) {
      toast.error("Insufficient Lead Verification Credits: Please add more credits");
      return;
    }

    if (userVerifiedStatus && phoneNumber && range > phoneNumberLimit) {
      toast.error("Insufficient Phone Number Credits: Please add more credits");
      return;
    }
    setIsAddToCampaignDialogOpen(false);
    setDailogType("");
    setIsCampaign(true);

    const selectedLeads = leads.filter((lead) =>
      verifyLeads
        ? selectedRows.includes(lead?.id) &&
        ["verified", "risky", "unverified"].includes(lead.email_status)
        : selectedRows.includes(lead?.id)
    );

    if (selectMenuDropdown?.selectFirst) {
      const range =
        (selectLastResults ?? 0) -
        (selectFirstResults ?? 0) +
        (selectLastResults === selectFirstResults ? 1 : 0);
      const batchId = uuidv4();
      setOpenDialog(false);
      setLeadCreditDialogOpen(true)
      setLeadCreditTab('download summary')
      setItemCountStatus(true)
      handleRefresh()
      const rangeValue =
        (selectLastResults ?? 0) -
        (selectFirstResults ?? 0) +
        (selectLastResults === selectFirstResults ? 1 : 0);
      const loadingToastId = toast.loading(`Adding ${rangeValue + 1} leads in campaign...`, {
        duration: Infinity,
      });

      try {
        const response = await addLeadsToCampaign({
          name: getSearchName(),
          campaignId: campaignId || selectedCampaign?.id,
          leads: ["2466a089-ca64-45a7-bce5-476b6cb57e46"],
          checkDuplicates: leadDuplicate,
          useBounce: verifyLeads,
          workspaceId,
          dataSelected: [],
          batchId,
          all_results: true,
          start: selectFirstResults,
          end: selectLastResults,
          totalSelected: range,
          rangeValue,
          page_size: paginationModel?.pageSize,
          query: usedFilter,
          phoneNumber,
        }).unwrap();
        setSelectMenuDropdown({
          selectPage: false,
          selectAll: false,
          selectFirst: false,
        });
        setSelectFirstResults(1);
        setSelectLastResults(25);
        toast.dismiss(loadingToastId);
        toast(`Estimated Validation Time: ${formatDurations(response?.message?.ETC)}`, {
          duration: 3000,
        });
      } catch (error) {
        if (error?.data?.error?.message && error?.data?.error?.message === "Email not verified!") {
          toast.error(error?.data?.error?.message, { duration: 3000 });
          toast.dismiss(loadingToastId);
          setVerified("unverified");
        } else {
          toast.dismiss(loadingToastId);
          toast.error("Failed to export leads. Please try again.", { duration: 3000 });
        }
      }
      return;
    }
    if (!verifyLeads) {
      const limit = 1000;
      const total = selectedLeads.length;
      const batchId = uuidv4();
      for (let i = 0; i < total; i += limit) {
        const start = i;
        const end = i + limit > total ? i + (total % limit) : i + limit;
        const chunk = selectedLeads.slice(start, end);
        try {
          await addLeadsToCampaign({
            name: getSearchName(),
            campaignId: campaignId || selectedCampaign?.id,
            leads: selectedRows,
            checkDuplicates: leadDuplicate,
            useBounce: verifyLeads,
            workspaceId,
            dataSelected: chunk,
            batchId,
            query: usedFilter,
            phoneNumber,
          }).unwrap();
          toast.loading(`Adding ${total} leads in campaign...`, { duration: 3000 });
          setIsCampaign(false);
          setSelectedCampaign(null);
          setVerifyLeads(false);
          setLeadDuplicate(true);
          setSnackbarMsg(`${end} / ${total} leads uploading`);
        } catch (error) {
          console.error("Error processing chunk:", error);
          continue;
        }
      }
      setLeadCreditDialogOpen(true)
      setLeadCreditTab('download summary')
      setItemCountStatus(true)
      handleRefresh()
    } else {
      try {
        const batchId = uuidv4();
        const response = await addLeadsToCampaign({
          name: getSearchName(),
          campaignId: campaignId || selectedCampaign?.id,
          leads: selectedRows,
          checkDuplicates: leadDuplicate,
          useBounce: verifyLeads,
          workspaceId,
          dataSelected: [],
          batchId,
          query: usedFilter,
          phoneNumber,
        }).unwrap();
        setLeadCreditDialogOpen(true)
        setLeadCreditTab('download summary')
        setItemCountStatus(true)
        handleRefresh()
        toast.loading(`Adding ${selectedRows?.length} leads in campaign...`, { duration: 3000 });
        setTimeout(() => {
          toast(`Estimated Validation Time: ${formatDurations(response?.message?.ETC)}`, {
            duration: 3000,
          });
        }, 3000);

        setIsCampaign(false);
        setSelectedCampaign(null);
        setVerifyLeads(false);
        setLeadDuplicate(true);
        if (campaignId) {
          navigate(`/campaigns/${campaignId}`);
        }
        window.Intercom("trackEvent", "Leads added to Campaign");
        setCurrentResults(true);
      } catch (error) {
        setCurrentResults(false);
        setIsCampaign(false);
        setSelectedCampaign(null);
        setVerifyLeads(false);
        setLeadDuplicate(true);
      }
    }
  };

  const handleAddToCampaignDialogClose = () => {
    setIsAddToCampaignDialogOpen(false);
    setDailogType("");
    setSelectedCampaign(null);
    setIsCampaign(false);
    setVerifyLeads(false);
    setLeadDuplicate(true);
  };

  const handleCloseConfirmationModal = () => {
    setAddToCampaignConfirmation(false);
    setSelectedCampaign(null);
    setIsCampaign(false);
    setVerifyLeads(false);
    setLeadDuplicate(true);
  };

  const handleDownloadCsvClick = async () => {
    refetchUsage()
    const activeSelection = getActiveSelectedRows()
    const range = ((selectLastResults ?? 0) - (selectFirstResults ?? 0))
    const actualSelectionCount = selectMenuDropdown?.selectFirst ? range : activeSelection.length
    if (activeSelection.length > dailyLeadLimit) {
      toast.error(
        `Download Leads exceeds the Daily Limit of ${dailyLeadLimit}. You selected ${activeSelection.length}.`
      )
      return
    }
    if (userVerifiedStatus && phoneNumber && activeSelection.length > phoneNumberLimit) {
      toast.error(
        `Download Leads exceeds the Phone Number Limit of ${phoneNumberLimit}. You selected ${activeSelection.length}.`
      )
      return
    }

    if (userVerifiedStatus && !phoneNumber && activeSelection.length > leadsCredits) {
      toast.error('Insufficient Lead Credits: Please add more credits')
      return
    }

    if (verifyLeads && actualSelectionCount > bounceCredits) {
      toast.error('Insufficient Lead Verification Credits: Please add more credits')
      return
    }

    if (userVerifiedStatus && phoneNumber && range > phoneNumberLimit) {
      toast.error("Insufficient Phone Number Credits: Please add more credits");
      return;
    }

    if (range > 10000) {
      const toastId = toast.error("The selected range must not exceed 10000 leads", {
        duration: 2000,
        id: lastErrorToast,
      });
      setLastErrorToast(toastId);
      return;
    }

    if (selectLastResults < selectFirstResults) {
      const toastId = toast.error(
        "The last selection value must be greater than the first selection value.",
        {
          duration: 2000,
          id: lastErrorToast,
        }
      );
      setLastErrorToast(toastId);
      return;
    }
    const dataToFilter = alignment === 'Companies' ? companies : leads;
    const idField = alignment === 'Companies' ? 'company_id' : 'id';
    const selectedLeads = Array.isArray(activeSelection)
      ? dataToFilter.filter((item) => activeSelection.includes(item?.[idField]))
      : []
    setLeadCreditDialogOpen(true)
    setLeadCreditTab('download summary')
    setItemCountStatus(true)
    handleRefresh()

    if (selectMenuDropdown?.selectFirst) {
      const range = ((selectLastResults ?? 0) - (selectFirstResults ?? 0) + (selectLastResults === selectFirstResults ? 1 : 0))
      const batchId = uuidv4()
      const searchName = getSearchName()
      setOpenDialog(false)
      setOpenListDialog(false)
      const rangeValue = ((selectLastResults ?? 0) - (selectFirstResults ?? 0))
      const loadingToastId = toast.loading(`Downloading ${rangeValue + 1} ${alignment === 'Companies' ? 'companies' : 'leads'}: In progress...`, { duration: 2000 })
      try {
        const activeSelection = alignment === 'Companies' ? selectedCompanyRows : selectedRows;
        const queryFilter = alignment === 'Companies' ? companyFilter : usedFilter;
        if (alignment === 'Companies') {
          await lookupCompany({
            companies: activeSelection,
            name: searchName,
            useBounce: verifyLeads,
            phoneNumber,
            workspaceId,
            dataSelected: [],
            batchId,
            all_results: true,
            start: selectFirstResults,
            end: selectLastResults,
            totalSelected: range,
            rangeValue,
            page_size: paginationModel?.pageSize,
            query: queryFilter,
            list: listId
          }).unwrap()
        } else {
          await lookupLeads({
            leads: activeSelection,
            name: searchName,
            useBounce: verifyLeads,
            phoneNumber,
            workspaceId,
            dataSelected: [],
            batchId,
            all_results: true,
            start: selectFirstResults,
            end: selectLastResults,
            totalSelected: range,
            rangeValue,
            page_size: paginationModel?.pageSize,
            query: usedFilter,
            list: listId
          }).unwrap()
        }
        setListId(null)
        setSelectMenuDropdown({
          selectPage: false,
          selectAll: false,
          selectFirst: false,
        });
        setSelectFirstResults(1);
        setSelectLastResults(25);
        toast.dismiss(loadingToastId);
        refetchUsage();
      } catch (error) {
        toast.dismiss(loadingToastId);
        if (error?.data?.error?.message && error?.data?.error?.message === "Email not verified!") {
          setLeadCreditDialogOpen(false);
          toast.error(error?.data?.error?.message, { duration: 3000 });
          setVerified("unverified");
        } else {
          toast.error(`Failed to export ${alignment === 'Companies' ? 'companies' : 'leads'}. Please try again.`, { duration: 3000 })
        }
      }
      return;
    }
    if (!verifyLeads) {
      const limit = 1000;
      const total = selectedLeads?.length;
      const searchName = getSearchName();
      const batchId = uuidv4();
      for (let i = 0; i < total; i += limit) {
        const start = i;
        const end = i + limit > total ? i + (total % limit) : i + limit;
        const chunk = selectedLeads?.slice(start, end);
        try {
          if (alignment === 'Companies') {
            await lookupCompany({
              companies: activeSelection,
              name: searchName,
              phoneNumber,
              workspaceId,
              dataSelected: chunk,
              batchId,
              all_results: false,
              list: listId,
              query: companyFilter
            }).unwrap()
          } else {
            await lookupLeads({
              leads: activeSelection,
              name: searchName,
              useBounce: verifyLeads,
              workspaceId,
              dataSelected: chunk,
              batchId,
              all_results: false,
              phoneNumber,
              list: listId,
              query: usedFilter
            }).unwrap()
          }
          setListId(null)
          setOpenDialog(false)
          setOpenListDialog(false)
          setOpenDialog(false);
          refetchUsage();
          if (end >= total) {
            setBatchIdForDownload(batchId);
            setOpenDialog(false);
            setOpenListDialog(false);
          }
        } catch (error) {
          console.error("Error processing chunk:", error);
          setOpenDialog(false);
          setOpenListDialog(false);
          continue;
        }
      }
    } else {
      try {
        const searchName = getSearchName();
        const batchId = uuidv4();
        const { message } = await lookupLeads({
          leads: selectedRows,
          name: searchName,
          useBounce: verifyLeads,
          workspaceId,
          dataSelected: [],
          batchId,
          all_results: false,
          phoneNumber,
          list: listId,
          query: usedFilter,
        }).unwrap();
        setListId(null);
        setOpenDialog(false);
        setOpenListDialog(false);
        toast.success(message, {
          id: toast.loading(`Processing ${total} contacts...`, { duration: 3000 }),
          duration: 2000,
        });
        refetchUsage();
      } catch (error) {
      }
    }
  };

  const user = useSelector((state) => state.user);
  const id = user?._id;

  const handleEmployeesSeachBulk = () => {
    let domainsAndNames = [];

    if (selectMenuDropdown?.selectFirst) {
      const startIndex = selectFirstResults - 1;
      const endIndex = Math.min(selectLastResults - 1, usedLeads.length - 1);

      const rangeCompanies = usedLeads.slice(startIndex, endIndex + 1);

      domainsAndNames = rangeCompanies
        .map(company => ({
          domain: company.primary_domain || company.website_url,
          name: company.name
        }))
        .filter(item => item.domain || item.name)
        .flatMap(item => [item.domain, item.name].filter(Boolean));
    } else if (getActiveSelectedRows().length > 0) {
      const selectedCompanies = usedLeads.filter(company =>
        getActiveSelectedRows().includes(company?.company_id || company?.id)
      );

      domainsAndNames = selectedCompanies
        .map(company => ({
          domain: company.primary_domain || company.website_url,
          name: company.name
        }))
        .filter(item => item.domain || item.name)
        .flatMap(item => [item.domain, item.name].filter(Boolean));
    } else {
      console.log('No companies selected');
      return;
    }

    if (domainsAndNames.length > 0) {
      setSelectMenuDropdown({
        selectPage: false,
        selectAll: false,
        selectFirst: false
      });
      setSelectFirstResults(1);
      setSelectLastResults(25);

      dispatch(
        setSeachData({
          ...serachDataFromRedux,
          leads: [],
          filter: {
            link: domainsAndNames,
          },
          shouldTrigger: true,
          selectedRows: [],
          selectedCompanyRows: [],
          alignment: 'People'
        })
      );
    }
  };
  const fetchDownloadedData = async () => {
    await changeDownloadCsvResults(id).unwrap();
    refetchUsage();
    refetchLeadUsage();
  };

  useEffect(() => {
    if (leadCreditTab === "download summary") {
      const timer = setTimeout(() => {
        handleRefresh();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [leadCreditTab, handleRefresh]);

  useEffect(() => {
    if (leadCreditTab === "download summary" && page === 1) {
      const interval = setInterval(() => {
        handleRefresh();
      }, 5000);

      return () => {
        clearInterval(interval);
      };
    }
  }, [leadCreditTab, page]);

  const handelDowloadCsv = async (item) => {
    let file;
    setSelectedFileId(item?._id);
    if (!item?.leadSavedUrl) {
      file = alignment === 'Companies' ? await getDownloadCompanyFile(item?._id).unwrap() : await getDownloadFile(item?._id).unwrap();
      downloadCsv(item.name, file?.data, item?.leadSavedUrl);
      return;
    }
    await downloadCsvWithSignedURL(item?.leadSavedUrl);
  };

  const handleViewAction = async (item) => {
    closeCreditModal();

    if (item.queryHash && masterListId) {
      setActiveSavedTab("saved");

      setCurrentQueryHash(item.queryHash);
      setCurrentQueryHashName(item.name);

      setMasterPaginationModel({ page: 0, pageSize: masterPaginationModel.pageSize });
    }
  };

  const handleClearQueryHashFilter = () => {
    setCurrentQueryHash(null);
    setCurrentQueryHashName(null);
    setPrevFilter({});

    setMasterPaginationModel({ page: 0, pageSize: masterPaginationModel.pageSize });
  };
  const companyColumns = [
    {
      field: "action",
      headerName: "",
      width: 55,
      renderCell: (params) => (
        <Tooltip title="Search Employees within Our Database">
          <IconButton color="primary" onClick={(e) => {
            e.stopPropagation();
            handleEmployeesSearchClick(params);
          }}>
            <SearchIcon />
          </IconButton>
        </Tooltip>
      ),
    },
    {
      field: "name",
      headerName: "Name",
      width: 250,
    },
    {
      field: "primary_domain",
      headerName: "Email Domain",
      width: 200,
    },
    {
      field: "industry",
      headerName: "Industry",
      width: 200,
    },
    {
      field: "technology_names",
      headerName: "Technology Name",
      width: 200,
    },
    {
      field: "founded_year",
      headerName: "Founded Year",
      width: 200,
    },
    {
      field: "location",
      headerName: "Location",
      width: 300,
      renderCell: (params) => {
        const theme = useTheme()
        const city = params.row.city || "";
        const state = params.row.state || "";
        const country = params.row.country || "";
        const locationParts = [city, state, country].filter((part) => part);
        const locationString = locationParts.length > 0 ? locationParts.join(", ") : "N/A";

        return (
          <Typography
            sx={{
              color: theme?.palette.primary.primaryText,
              fontSize: "13px",
              fontWeight: "500",
              lineHeight: "16px",
              letterSpacing: "0em",
              cursor: "pointer",
              overflow: "hidden",
              textOverflow: "ellipsis",
              width: "190px",
            }}
          >
            {locationString}
          </Typography>
        );
      },
      valueGetter: (params) => {
        const city = params.row.city || "";
        const state = params.row.state || "";
        const country = params.row.country || "";
        const locationParts = [city, state, country].filter((part) => part);
        return locationParts.length > 0 ? locationParts.join(", ") : "";
      },
    },
    {
      field: "phone",
      headerName: "Phone",
      width: 200,
    },
    {
      field: "country",
      headerName: "Country",
      width: 200,
    },
    {
      field: "estimated_num_employees",
      headerName: "Employees",
      width: 200,
    },
    {
      field: "total_funding",
      headerName: "Total Funding",
      width: 200,
    },
    {
      field: "keywords",
      headerName: "Keywords",
      width: 200,
    },
    {
      field: "languages",
      headerName: "Languages",
      width: 200,
    },
    {
      field: "twitter_url",
      headerName: "Twitter",
      width: 200,
    },
    {
      field: "website_url",
      headerName: "Website",
      width: 200,
    },
    {
      field: "crunchbase_url",
      headerName: "CrunchBase URL",
      width: 200,
    },
    {
      field: "intent.composite_score",
      headerName: "Intent Composite Score",
      width: 200,
    },
    {
      field: "intent.topic",
      headerName: "Intent Topic",
      width: 200,
    },
    {
      field: "intent.category",
      headerName: "Intent Category",
      width: 200,
    },
  ];
  const slotPropStyles = {
    panel: {
      sx: {
        "& .MuiDataGrid-filterForm": {
          borderRadius: "8px",
          p: "15px",
          flexDirection: "column",
          border: `1px solid ${theme.palette.grey[300]}`,
          gap: 2,
          pt: 2,
        },
        "& .MuiDataGrid-filterFormColumnInput, .MuiDataGrid-filterFormOperatorInput": {
          width: "100%",

          "& div": {
            p: 1,
            borderRadius: "8px",

            border: `1px solid ${theme.palette.grey[300]}`,
            "&:hover": {
              border: "1px solid #28287B",
            },
            "&:before": { borderBottom: "none" },
            "&:after": { borderBottom: "none" },
            "&:hover:before": {
              borderBottom: "none",
            },
          },
        },

        "& .MuiDataGrid-filterFormValueInput": {
          width: "100%",

          "& div div": {
            p: 1,
            borderRadius: "8px",

            border: `1px solid ${theme.palette.grey[300]}`,
            "&:hover": {
              border: "1px solid #28287B",
              "&:before": {
                borderBottom: "none",
              },
            },
            "&:before": { borderBottom: "none" },
            "&:after": { borderBottom: "none" },
          },
        },
        "& .MuiDataGrid-filterFormDeleteIcon": {
          position: "absolute",
          top: 0,
          right: 0,
          width: 30,
        },
        "& .MuiDataGrid-panelHeader div ": {
          m: 0,
          "& .MuiFormLabel-root.MuiInputLabel-root": { display: "none" },
          "& .MuiInput-input": {
            padding: "10px",
            borderRadius: "8px",
            border: `1px solid ${theme.palette.grey[300]}`,
            "&:hover:not(.Mui-disabled, .Mui-error)": {
              border: `1px solid ${theme.palette.grey[700]}`,
            },
          },
          "&:before": { borderBottom: "none" },
          "&:after": { borderBottom: "none" },
          "&:hover:before": {
            borderBottom: "none",
          },
        },

        "& .MuiDataGrid-columnsPanel": {
          px: 2,
          py: 0,
          "& .MuiDataGrid-columnsPanelRow": {
            "& label": {
              width: "100%",
              display: "flex",
              flexDirection: "row-reverse",
              justifyContent: "space-between",
              m: 0,
              "& .MuiSwitch-track": {
                backgroundColor: theme.palette.grey[300],
              },
              "& .Mui-checked+.MuiSwitch-track": {
                backgroundColor: "#34C759",
              },
            },
          },
        },
        "& .MuiDataGrid-panelFooter": {
          px: 2,
        },
      },
    },

    columnMenu: {
      sx: {
        "& .MuiDivider-root": { margin: 0, display: "none" },
        "& .MuiTypography-root": {
          fontSize: "13px",
          fontWeight: "700",
          color: alpha(theme.palette.primary.main, 0.8),
        },
        "& .MuiSvgIcon-root": { fill: alpha(theme.palette.primary.main, 0.8) },
        "& .MuiMenuItem-root": {
          my: 1,
          mx: 2,
          borderRadius: "8px",
          "&:hover": {
            backgroundColor: theme.palette.grey[200],
            "& .MuiSvgIcon-root": { fill: theme.palette.primary.main },
            "& .MuiTypography-root": {
              color: theme.palette.primary.main,
            },
          },
        },
      },
    },
    footer: {
      sx: {
        "& .MuiDataGrid-selectedRowCount, .MuiTablePagination-selectLabel,.MuiSelect-select.MuiInputBase-input, .MuiTablePagination-displayedRows":
        {
          fontSize: "14px",
          fontWeight: "700",
          color: alpha(theme.palette.primary.main, 0.8),
        },
      },
    },
  };

  useEffect(() => {
    if (typeof leadsCredits === "number") {
      const formatted = new Intl.NumberFormat("en-US").format(leadsCredits);
      setFormattedNumber(formatted);
    } else {
      setFormattedNumber(0);
    }
  }, [leadsCredits]);

  if (leadUsage && timezone) {
    leadUsage.forEach((item) => {
      const date = moment.utc(item?.data?.createdAt).tz(timezone).format("MM/DD/YYYY");
      if (!groupedByDate[date]) {
        groupedByDate[date] = [];
      }
      groupedByDate[date].push(item);
    });
  }

  const transformedGroupedByDate = Object.entries(groupedByDate).map(([date, items]) => {
    const sumAmount = items.reduce(
      (acc, item) => acc + Math.abs(parseFloat(item?.data?.amount)),
      0
    );
    return { date, items, sumAmount };
  });

  const handleEnreachClick = async (newLeads, verifyLeads, activeRow) => {
    try {
      const { message } = await lookupLeads({
        leads: newLeads,
        name: "Enriched",
        type: activeRow,
        useBounce: verifyLeads,
        workspaceId,
        batchId: null,
        dataSelected: null,
      }).unwrap();
      toast.success(message, { duration: 2000 });
      handleCloseOpenImportLeadsDialog();
    } catch (error) {
      toast.error(error.data.error.message, { duration: 2000 });
    }
  };

  const handleLeadsUpdate = (newLeads, verifyLeads, activeRow) => {
    handleEnreachClick(newLeads, verifyLeads, activeRow);
  };

  const handleMouseLeave = () => {
    setDialogOpen(false);
  };

  const handleMouseEnter = async ({ score, date, data, domain }) => {
    setHoveredScore(score);
    setHoveredDate(date);
    setDialogOpen(true);
    const topicsArray = data.map((item) => item.topic);

    if (
      lastRequestParams.domain === domain &&
      JSON.stringify(lastRequestParams.topicsArray) === JSON.stringify(topicsArray)
    ) {
      setHoveredRow(lastRequestParams.data);
      setIntentGraphLoading(false);
      return;
    }

    if (isCompanyIntentLoading) {
      setIntentGraphLoading(true);
    }
    try {
      setIntentGraphLoading(true);
      const results = await getCompanyIntent({ domain, topicsArray }).unwrap();

      if (results) {
        setHoveredRow(results?.data);
        setLastRequestParams({
          domain,
          topicsArray,
          data: results?.data,
        });
        setIntentGraphLoading(false);
      } else {
        setIntentGraphLoading(false);
        throw new Error('No results returned');
      }
    } catch (err) {
      setIntentGraphLoading(false);
      console.error('Error fetching company intent:', err);
    }
  };

  const handleRelevanceFilter = () => {
    setRelevanceToggle(false);
  };

  const apiRef = useGridApiRef();

  const handleOpenFilterMenu = (columnField) => {
    if (apiRef.current.showFilterPanel) {
      apiRef.current.showFilterPanel(columnField);
    }
  };

  const handleOpenFilter = () => {
    onOpenMobileFilterDrawer();
  };

  const handleOpenColumnMenuForManagement = () => {
    if (apiRef.current && typeof apiRef.current.showColumnMenu === "function") {
      apiRef.current.showColumnMenu("name");

      const observer = new MutationObserver((mutations) => {
        const manageColumnsButton = Array.from(
          document.querySelectorAll(".MuiTypography-root")
        ).find((el) => el.textContent.trim() === "Manage columns");
        if (manageColumnsButton) {
          manageColumnsButton.click();
          observer.disconnect();
        }
      });

      observer.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }
  };

  const calculateEstimatedTime = (totalLeads, totalLeadsAdded) => {
    if (!totalLeads || totalLeads <= 0) return "N/A";
    if (totalLeadsAdded >= totalLeads) return "";

    const processingRatePerLead = 5 / 100;
    const remainingLeads = totalLeads - totalLeadsAdded;

    if (totalLeadsAdded === 0) return "30 min";

    let estimatedTime = remainingLeads * processingRatePerLead;

    const minTime = Math.max(30, 60 - Math.floor(Math.max(0, (35000 - totalLeads) / 1000)));
    estimatedTime = Math.max(estimatedTime, minTime);

    if (estimatedTime >= 60) {
      const hours = Math.floor(estimatedTime / 60);
      const minutes = Math.ceil(estimatedTime % 60);
      return minutes > 0 ? `${hours}h ${minutes} min` : `${hours}h`;
    }
    return `${Math.ceil(estimatedTime)} min`;
  };

  const calculateValidationTime = (pendingEmailsCount) => {
    if (!pendingEmailsCount || pendingEmailsCount <= 0) return "";

    // Smart calculation: 2-15 mins per email
    // Use average of 2 mins for initial estimate, but adjust based on pending count
    let avgTimePerEmail = 2; // minutes

    // For larger batches, assume some optimization and reduce average time
    if (pendingEmailsCount > 100) {
      avgTimePerEmail = 6; // Faster processing for bulk
    } else if (pendingEmailsCount > 50) {
      avgTimePerEmail = 7;
    }

    let estimatedTime = pendingEmailsCount * avgTimePerEmail;

    if (estimatedTime >= 60) {
      const hours = Math.floor(estimatedTime / 60);
      const minutes = Math.ceil(estimatedTime % 60);
      return minutes > 0 ? `${hours}h ${minutes} min` : `${hours}h`;
    }
    return `${Math.ceil(estimatedTime)} min`;
  };

  return (
    <>
      {
        {
          verified: (
            <>
              <Box
                sx={{
                  width: { xs: "100%", md: "calc(75% - 8px)" },
                  borderRadius: "12px",
                  backgroundColor: "#fff",
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                  overflow: "hidden",
                  flex:1
                }}
              >
                <Box
                  sx={{
                    width: "100%",
                    height: "100%",
                    backgroundColor: "white",
                    p: 2,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-start",
                    alignItems: "space-between",
                    boxShadow: "0px 12px 15px 0px #4B71970D",
                    borderRadius: "12px",
                    gap: "10px",
                    flex:1,
                  }}
                >
                  <LeadInfo
                    isLoadingUsage={isLoadingUsage}
                    formattedNumber={formattedNumber}
                    usage={usage}
                    setLeadCreditDialogOpen={setLeadCreditDialogOpen}
                    setLeadCreditTab={setLeadCreditTab}
                    fetchDownloadedData={fetchDownloadedData}
                    isMobile={isMobile}
                    theme={theme}
                    closedCount={closedCount}
                    handleClickOpenImportLeadsDialog={handleClickOpenImportLeadsDialog}
                    relevanceToggle={relevanceToggle}
                    handleClickRelevanceButton={handleClickRelevanceButton}
                    handleCloseRelevance={handleCloseRelevance}
                    isPanelOpen={isPanelOpen}
                    setIsPanelOpen={setIsPanelOpen}
                    descendingOpen={descendingOpen}
                    setDescendingOpen={setDescendingOpen}
                    handleRelevanceFilter={handleRelevanceFilter}
                    setActiveSavedTab={setActiveSavedTab}
                    activeSavedTab={activeSavedTab}
                    alignment={alignment}
                    usedTotal={usedTotal}
                  />
                  <Box
                    sx={{
                      display: "flex",
                      flexGrow: 1,
                      width: "100%",
                      height: "90%",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        width: "100%",
                        overflowY: "hidden",
                      }}
                    >
                      {activeSavedTab === "saved" ? (
                        <MasterListLeadsTab
                          masterListLeads={masterListLeads}
                          masterLeadsLoading={masterLeadsLoading || isFetchingMasterLeads || listsLoading}
                          paginationModel={masterPaginationModel}
                          setPaginationModel={setMasterPaginationModel}
                          theme={theme}
                          className={classes.customDataGrid}
                          dataGridStyles={dataGridStyles}
                          handleRowClick={(id) => {
                            setIsLeadDetailDrawerOpen(true)
                            setRowClickedId(id)
                          }}
                          canEdit={canEdit}
                          handleOpenFilter={handleOpenFilter}
                          handleOpenColumnMenuForManagement={handleOpenColumnMenuForManagement}
                          handleClickToggleButton={handleClickToggleButton}
                          toggleButton={toggleButton}
                          handleCloseToggleButton={handleCloseToggleButton}
                          setLeadCreditDialogOpen={setLeadCreditDialogOpen}
                          setLeadCreditTab={setLeadCreditTab}
                          alignment={alignment}
                          currentQueryHashName={currentQueryHashName}
                          onClearFilter={handleClearQueryHashFilter}
                        />
                      ) : ((!isCompanyTab && (prevCount === 0 || filterCount === 0) && usedLeads.length === 0 && !isLoadingSingleLead && !companyId) || (isCompanyTab && (prevCount === 0 || companyFilterCount === 0) && usedLeads.length === 0 && !isLoadingSingleLead && !companyId && !isLoadingSingleCompany)) ? (
                        <FilterDescriptionComponent
                          setSearchName={setSearchName}
                          setSearchId={setSearchId}
                          setIsSavedSearchDialogOpen={setIsSavedSearchDialogOpen}
                          triggerGetAllSavedSearches={triggerGetAllSavedSearches}
                          setActiveSavedTab={setActiveSavedTab}
                          handleShowAllSavedSearchClick={handleShowAllSavedSearchClick}
                          isMobile={isMobile}
                          handleDrawerToggle={onOpenMobileFilterDrawer}
                        />
                      ) : (
                        <>
                          <Box
                            sx={{
                              width: "100%",
                              display: "flex",
                              flexDirection: "column",
                              minHeight: 0,
                              flex: 1,
                            }}
                          >
                            <DataGridHeader
                              alignment={alignment}
                              selectedRows={selectedRows}
                              selectedCompanyRows={selectedCompanyRows}
                              selectLastResults={selectLastResults}
                              setSelectLastResults={setSelectLastResults}
                              selectFirstResults={selectFirstResults}
                              setSelectFirstResults={setSelectFirstResults}
                              usedTotal={usedTotal}
                              selectMenuDropdown={selectMenuDropdown}
                              handleAddToCampaignClick={handleAddToCampaignClick}
                              handleOpenFilter={handleOpenFilter}
                              handleConfirmDownload={handleConfirmDownload}
                              handleConfirmListDownload={handleConfirmListDownload}
                              handleClickToggleButton={handleClickToggleButton}
                              toggleButton={toggleButton}
                              handleCloseToggleButton={handleCloseToggleButton}
                              handleOpenColumnMenuForManagement={handleOpenColumnMenuForManagement}
                              setSelectMenuDropdown={setSelectMenuDropdown}
                              isFindLeadsLoading={isFindLeadsLoading || isSearching}
                              isfindCompaniesLoading={isfindCompaniesLoading || isSearching}
                              canEdit={canEdit}
                              usedLeads={usedLeads}
                              handleEmployeesSeachBulk={handleEmployeesSeachBulk}
                              paginationModel={paginationModel}
                              setLeadCreditDialogOpen={setLeadCreditDialogOpen}
                              setLeadCreditTab={setLeadCreditTab}
                              fetchDownloadedData={fetchDownloadedData}
                              leadsCredits={leadsCredits}
                              phoneNumberLimit={phoneNumberLimit}
                              dailyLeadLimit={dailyLeadLimit}
                              user={user}
                              total={total}
                              companiesTotal={companiesTotal}
                              handleOpenFilterMenu={handleOpenFilterMenu}
                            />
                            <MainDataGridComponent
                              dataGridStyles={dataGridStyles}
                              selectMenuDropdown={selectMenuDropdown}
                              slotPropStyles={slotPropStyles}
                              alignment={alignment}
                              companyColumns={companyColumns}
                              usedFilter={usedFilter}
                              usedTotal={usedTotal}
                              usedLeads={usedLeads}
                              isFindLeadsLoading={isFindLeadsLoading || isLoadingSingleLead || isSearching}
                              isfindCompaniesLoading={isfindCompaniesLoading || isLoadingSingleCompany || isSearching}
                              canEdit={canEdit}
                              handleAddToCampaignClick={handleAddToCampaignClick}
                              handleOpenFilter={handleOpenFilter}
                              handleOpenColumnMenuForManagement={handleOpenColumnMenuForManagement}
                              handleClickToggleButton={handleClickToggleButton}
                              toggleButton={toggleButton}
                              handleCloseToggleButton={handleCloseToggleButton}
                              setLeadCreditDialogOpen={setLeadCreditDialogOpen}
                              setLeadCreditTab={setLeadCreditTab}
                              leadsCredits={leadsCredits}
                              setSelectMenuDropdown={setSelectMenuDropdown}
                              setSelectFirstResults={setSelectFirstResults}
                              setSelectLastResults={setSelectLastResults}
                              handleRowClick={(id) => {
                                setIsLeadDetailDrawerOpen(true)
                                setRowClickedId(id)
                              }}
                              setIsLeadDetailDrawerOpen={setIsLeadDetailDrawerOpen}
                              setRowClickedId={setRowClickedId}
                              apiRef={apiRef}
                              selectedRows={selectedRows}
                              handleNewTabPaginationChange={handleNewTabPaginationChange}
                              newTabPagination={newTabPagination}
                              selectedCompanyRows={selectedCompanyRows}
                              activeSavedTab={activeSavedTab}
                              dialogOpen={dialogOpen}
                              setDialogOpen={setDialogOpen}
                              hoveredScore={hoveredScore}
                              setHoveredScore={setHoveredScore}
                              hoveredDate={hoveredDate}
                              setHoveredDate={setHoveredDate}
                              hoveredRow={hoveredRow}
                              setHoveredRow={setHoveredRow}
                              intentGraphLoading={intentGraphLoading}
                              setIntentGraphLoading={setIntentGraphLoading}
                              handleMouseEnter={handleMouseEnter}
                              setPaginationModel={setPaginationModel}
                              paginationModel={paginationModel}
                            />
                            <SimpleBarChartDialog
                              open={dialogOpen}
                              score={hoveredScore}
                              date={hoveredDate}
                              row={hoveredRow}
                              onClose={handleMouseLeave}
                              intentGraphLoading={intentGraphLoading}
                            />
                          </Box>
                        </>
                      )}
                    </Box>
                  </Box>
                </Box>
              </Box>
              {usedLeads?.map(
                (item) =>
                  (alignment === "Companies" ? item.company_id : item.id) === rowClickedId && (
                    <LeadDetailModal
                      isOpen={isLeadDetailDrawerOpen}
                      onClose={handleLeadDetailDrawerClose}
                      user={item}
                      handleAddToListClick={handleAddToListClick}
                      handleAddToCampaignClick={handleAddToCampaignClick}
                      isConfirmingLeads={isConfirmingLeads}
                      tab={alignment === "Companies" ? "companies" : "person"}
                      handleEmployeesSearchClick={handleEmployeesSearchClick}
                      shouldUnmask={shouldUnmask}
                    />
                  )
              )}

              {activeSavedTab === "saved" &&
                masterListLeads?.docs?.map(
                  (item) =>
                    item._id === rowClickedId && (
                      <ListDetailModal
                        isOpen={isLeadDetailDrawerOpen}
                        onClose={handleLeadDetailDrawerClose}
                        user={item}
                        handleAddToListClick={handleAddToListClick}
                        handleAddToCampaignClick={handleAddToCampaignClick}
                        isConfirmingLeads={isConfirmingLeads}
                        activeTab={alignment === "Companies" ? "Company" : "people"}
                      />
                    )
                )}

              <SavedSearchDrawer
                ref={savedSearchDrawerRef}
                alignment={alignment}
                onSearchSelect={handleSearchClick}
                onEditSearch={handleEditSearchClick}
              />

              <Dialog
                open={isSavedSearchDialogOpen}
                onClose={handleSaveSearchDialogClose}
                sx={{ backgroundColor: "rgba(4, 4, 30, 0.5)" }}
              >
                <DialogTitle
                  sx={{
                    fontSize: "20px",
                    fontWeight: 700,
                    lineHeight: "28px",
                    color: alpha(theme.palette.primary.main, 0.8),
                  }}
                >
                  Save Filter
                </DialogTitle>
                <DialogContent>
                  <Typography
                    sx={{
                      width: "100%",
                      textAlign: "left",
                      fontSize: "16px",
                      fontWeight: 700,
                      lineHeight: "20px",
                      color: alpha(theme.palette.primary.main, 0.8),
                      mt: 2,
                    }}
                  >
                    Filter name
                  </Typography>
                  <TextField
                    autoFocus
                    fullWidth
                    variant="outlined"
                    sx={{
                      mt: 2,
                      width: 480,
                      height: 40,
                      backgroundColor: "white",
                      "& div": { pl: 0.3 },
                      "& div fieldset": { borderRadius: "8px", border: "1px solid #E4E4E5" },
                      "& div input": {
                        py: 1.3,
                        fontSize: "13px",
                        fontWeight: 400,
                        lineHeight: "16px",
                        letterSpacing: "0em",
                        "&::placeholder": {
                          color: "rgba(40, 40, 123, 0.5)",
                        },
                      },
                    }}
                    name="searchName"
                    value={searchName}
                    onChange={(event) => setSearchName(event.target.value)}
                  />
                </DialogContent>
                <DialogActions sx={{ mb: 3, mx: 2 }}>
                  <Button onClick={handleSaveSearchDialogClose} variant="outlined" fullWidth>
                    Cancel
                  </Button>
                  <Button
                    disabled={!searchName.trim()}
                    onClick={handleSaveSearchDialogSave}
                    variant="contained"
                    fullWidth
                  >
                    {isSavingSearch ? (
                      <CircularProgress size={20} sx={{ color: "white" }} />
                    ) : (
                      "Save"
                    )}
                  </Button>
                </DialogActions>
              </Dialog>
              <Dialog
                open={isAddToCampaignDialogOpen}
                onClose={handleAddToCampaignDialogClose}
                sx={{
                  border: "1px solid #E4E4E5",
                  borderRadius: "8px",
                }}
              >
                <AddToCampaignDialog
                  open={isAddToCampaignDialogOpen}
                  dailogType={dailogType}
                  onClose={handleAddToCampaignDialogClose}
                  campaignsList={dailogType === "list" ? lists?.docs : campaignsList}
                  selectedCampaign={selectedCampaign}
                  setSelectedCampaign={setSelectedCampaign}
                  handleAddToCampaignDialogSave={
                    dailogType === "list"
                      ? handleAddToListDialogSave
                      : handleAddToCampaignDialogSave
                  }
                  verifyLeads={verifyLeads}
                  setVerifyLeads={setVerifyLeads}
                  leadDuplicate={leadDuplicate}
                  setLeadDuplicate={setLeadDuplicate}
                />
              </Dialog>

              <Dialog
                open={addToCampaignConfirmation}
                onClose={handleCloseConfirmationModal}
                sx={{
                  backgroundColor: "rgba(4, 4, 30, 0.5)",
                }}
                fullWidth
                maxWidth="xs"
              >
                <DialogTitle
                  sx={{
                    fontSize: "20px",
                    fontWeight: 700,
                    lineHeight: "28px",
                    color: alpha(theme.palette.primary.main, 0.8),
                  }}
                >
                  Add to Campaign
                </DialogTitle>
                <DialogContent>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      fontWeight: 600,
                      lineHeight: "21px",
                      color: alpha(theme.palette.primary.main, 0.8),
                      mt: 1,
                    }}
                  >
                    It looks like {alreadyExist ?? 0} of the {selectedRows?.length ?? 0} leads you
                    selected are already part of some campaigns. To avoid sending duplicate emails
                    and saving your credits, please choose the Check for Duplicates option before
                    continuing
                  </Typography>
                  {!verifyLeads && (
                    <Typography
                      sx={{
                        fontSize: "13px",
                        fontWeight: 500,
                        lineHeight: "16px",
                        color: alpha(theme.palette.primary.main, 0.8),
                        mt: 2,
                      }}
                    >
                      Check the box below if you'd like to validate these leads
                    </Typography>
                  )}
                  <FormControlLabel
                    control={
                      <Checkbox
                        icon={<OffCheckboxCustomIcon />}
                        checkedIcon={<OnCheckboxCustomIcon />}
                        checked={verifyLeads}
                        onChange={(e, value) => setVerifyLeads(value)}
                      />
                    }
                    label="Validate Emails"
                    sx={{
                      "& .MuiFormControlLabel-label": {
                        fontSize: "13px",
                        fontWeight: 500,
                        lineHeight: "16px",
                        color: alpha(theme.palette.primary.main, 0.8),
                      },
                      mt: 2,
                    }}
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        icon={<OffCheckboxCustomIcon />}
                        checkedIcon={<OnCheckboxCustomIcon />}
                        checked={leadDuplicate}
                        onChange={(e, value) => setLeadDuplicate(value)}
                      />
                    }
                    label="Check for duplicates across all campaigns"
                    sx={{
                      "& .MuiFormControlLabel-label": {
                        fontSize: "13px",
                        fontWeight: 500,
                        lineHeight: "16px",
                        color: alpha(theme.palette.primary.main, 0.8),
                      },
                      mt: 2,
                    }}
                  />
                </DialogContent>
                <DialogActions
                  sx={{
                    mb: 3,
                    mx: 2,
                    display: "flex",
                    flexDirection: { xs: "column", sm: "row" },
                    gap: 2,
                  }}
                >
                  <Button onClick={handleCloseConfirmationModal} variant="outlined" fullWidth>
                    Cancel
                  </Button>
                  <Button
                    variant="contained"
                    fullWidth
                    onClick={handleAddToCampaignDialogSave}
                    sx={{ "&.MuiButton-root": { margin: 0 } }}
                  >
                    Continue
                  </Button>
                </DialogActions>
              </Dialog>
              <Dialog
                open={leadCreditDialogOpen}
                onClose={closeCreditModal}
                fullScreen={isMobile}
                maxWidth="md" // Adjust this value as needed (e.g., "md", "xl")
                fullWidth
                sx={{
                  backgroundColor: "rgba(4, 4, 30, 0.5)",
                  "& .MuiDialog-paper": { height: { xs: "100%", sm: "90vh" }, width: "100%" },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "flex-start",
                    alignItems: "center",
                    width: "100%",
                    py: 3,
                    px: 3,
                    overflowX: "hidden",
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      width: "100%",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: "20px",
                        fontWeight: 700,
                        lineHeight: "28px",
                        letterSpacing: "0em",
                        color: alpha(theme.palette.primary.main, 0.8),
                      }}
                    >
                      {leadCreditTab === 'usage'
                        ? 'Lead Usage'
                        : leadCreditTab === 'download summary'
                          ? alignment === 'Companies'
                            ? 'Downloads - Company'
                            : 'Downloads - People'
                          : 'Enrichment'}
                    </Typography>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        width: "50%",
                        justifyContent: "flex-end",
                      }}
                    >
                      {itemCountStatus && leadCreditTab === "download summary" && (
                        <Typography
                          sx={{
                            fontSize: "14px",
                            fontWeight: 600,
                            lineHeight: "20px",
                            letterSpacing: "0em",
                            color: theme?.palette.primary.primaryText,
                            backgroundColor: "#f2f4f6",
                            border: "1px solid #8181B0",
                            borderRadius: "6px",
                            padding: "8px",
                          }}
                        >
                          Your leads will appear shortly
                        </Typography>
                      )}
                      {/* {(leadCreditTab === 'download summary') && (
                        <RefreshButton onClick={handleRefresh} />
                      )} */}
                    </Box>
                    <IconButton onClick={closeCreditModal}>
                      <Close />
                    </IconButton>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      width: "100%",
                      mt: 2,
                      height: { xs: "85vh", sm: "75vh" },
                      overflow: "hidden",
                      border: `1px solid ${theme.palette.grey[300]}`,
                      borderRadius: 1,
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "center",
                        alignItems: "center",
                        width: "100%",
                        height: "100%",
                      }}
                    >
                      <TableContainer
                        component={Paper}
                        sx={{ height: "100%", width: "100%", overflowX: "auto", ...scrollBarStyle }}
                      >
                        <Table
                          aria-label="simple table"
                          sx={{ borderCollapse: "revert", width: "100%" }}
                        >
                          {leadCreditTab === "download summary" && (
                            <TableHead>
                              <TableRow>
                                <TableCell>
                                  <Typography
                                    sx={{
                                      fontSize: "13px",
                                      fontWeight: 500,
                                      lineHeight: "16px",
                                      letterSpacing: "0em",
                                      color: "#8181B0",
                                    }}
                                  >
                                    Title
                                  </Typography>
                                </TableCell>
                                <TableCell align="left">
                                  <Typography
                                    sx={{
                                      fontSize: "13px",
                                      fontWeight: 500,
                                      lineHeight: "16px",
                                      letterSpacing: "0em",
                                      color: "#8181B0",
                                    }}
                                  >
                                    Date & Time
                                  </Typography>
                                </TableCell>
                                <TableCell align="left">
                                  <Typography
                                    sx={{
                                      fontSize: "13px",
                                      fontWeight: 500,
                                      lineHeight: "16px",
                                      letterSpacing: "0em",
                                      color: "#8181B0",
                                    }}
                                  >
                                    estimated completion time
                                  </Typography>
                                </TableCell>
                                <TableCell align="left">
                                  <Typography
                                    sx={{
                                      fontSize: "13px",
                                      fontWeight: 500,
                                      lineHeight: "16px",
                                      letterSpacing: "0em",
                                      color: "#8181B0",
                                    }}
                                  >
                                    Status
                                  </Typography>
                                </TableCell>
                                <TableCell align="left">
                                  <Typography
                                    sx={{
                                      fontSize: "13px",
                                      fontWeight: 500,
                                      lineHeight: "16px",
                                      letterSpacing: "0em",
                                      color: "#8181B0",
                                    }}
                                  >
                                    Download
                                  </Typography>
                                </TableCell>
                                {/* <TableCell align="left">
                                <Typography
                                  sx={{
                                    fontSize: "13px",
                                    fontWeight: 500,
                                    lineHeight: "16px",
                                    letterSpacing: "0em",
                                    color: "#8181B0",
                                  }}
                                >
                                  Add to Campaign
                                </Typography>
                              </TableCell> */}
                                <TableCell align="left">
                                  <Typography
                                    sx={{
                                      fontSize: "13px",
                                      fontWeight: 500,
                                      lineHeight: "16px",
                                      letterSpacing: "0em",
                                      color: "#8181B0",
                                      display: "flex",
                                      alignItems: "center",
                                    }}
                                  >
                                    Leads
                                    {/* <InfoIcon sx={{ marginRight: '4px' }}/> */}
                                    {/* <Tooltip title="We have verified the leads to enhance your delivery rates and safeguard your email accounts from burning out.">
                                  <InfoIcon />
                                </Tooltip> */}
                                  </Typography>
                                </TableCell>
                              </TableRow>
                            </TableHead>
                          )}
                          {leadCreditTab === "usage" ? (
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "flex-start",
                                alignItems: "center",
                                px: 3,
                                overflow: "hidden",
                              }}
                            >
                              <TableContainer
                                component={Paper}
                                sx={{ height: "100%", width: "100%", ...scrollBarStyle }}
                              >
                                <Table aria-label="simple table" sx={{ borderCollapse: "revert" }}>
                                  <TableBody>
                                    {transformedGroupedByDate.map(({ date, items, sumAmount }) => (
                                      <TableRow key={date}>
                                        <TableCell sx={{ fontWeight: 500, width: "80%" }}>
                                          {date}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 500, width: "20%" }}>
                                          {sumAmount}
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            </Box>
                          ) : leadCreditTab === "entrenchment" ? (
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "flex-start",
                                alignItems: "center",
                                px: 3,
                                overflow: "hidden",
                              }}
                            >
                              <Box
                                sx={{
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                  width: "100%",
                                  mt: 2,
                                  height: { xs: "85vh", sm: "75vh" },
                                  overflow: "hidden",
                                  borderRadius: 1,
                                }}
                              >
                                <Box
                                  sx={{
                                    display: "flex",
                                    flexDirection: "column",
                                    justifyContent: "center",
                                    alignItems: "center",

                                    width: "100%",
                                    height: "100%",
                                  }}
                                >
                                  <TableContainer
                                    component={Paper}
                                    sx={{ height: "100%", width: "100%", ...scrollBarStyle }}
                                  >
                                    <Table
                                      aria-label="simple table"
                                      sx={{ borderCollapse: "revert" }}
                                    >
                                      <TableBody />
                                    </Table>
                                  </TableContainer>
                                </Box>
                              </Box>
                            </Box>
                          ) : leadCreditTab === "download summary" ? (
                            <TableBody>
                              {isFilesFetching && page > 1 ? (
                                <TableRow>
                                  <TableCell colSpan={5} align="center">
                                    <CircularProgress />
                                  </TableCell>
                                </TableRow>
                              ) : (
                                downloadFiles?.map((item) => (
                                  <TableRow
                                    key={item._id}
                                    sx={{
                                      "&:last-child td, &:last-child th": { border: 0 },
                                      backgroundColor:
                                        !item.isDownload === false ? "#E6F2FF" : "inherit", // Conditional background color
                                    }}
                                  >
                                    <TableCell component="th" scope="row">
                                      <Typography
                                        sx={{
                                          fontSize: "13px",
                                          fontWeight: 500,
                                          lineHeight: "16px",
                                          letterSpacing: "0em",
                                          color: alpha(theme.palette.primary.main, 0.8),
                                        }}
                                      >
                                        {" "}
                                        {item.isDownload}
                                        {item.name}
                                      </Typography>
                                    </TableCell>
                                    <TableCell align="left">
                                      <Typography
                                        sx={{
                                          fontSize: "13px",
                                          fontWeight: 500,
                                          lineHeight: "16px",
                                          letterSpacing: "0em",
                                          color: alpha(theme.palette.primary.main, 0.8),
                                        }}
                                      >
                                        {timezone
                                          ? moment
                                            .utc(item.createdAt)
                                            .tz(timezone)
                                            .format('MM/DD/YYYY HH:mm')
                                          : moment(item.createdAt).format('MM/DD/YYYY HH:mm')}
                                      </Typography>
                                    </TableCell>
                                    <TableCell align="left">
                                      <Box
                                        sx={{
                                          display: "flex",
                                          alignItems: "center",
                                          width: "100%",
                                        }}
                                      >
                                        <Box sx={{ width: "100%", mr: 1 }}>
                                          <LinearProgress
                                            variant="determinate"
                                            value={(() => {
                                              const isCompanyAlignment = alignment === 'Companies';
                                              const totalCount = isCompanyAlignment ? item.totalCompanies : item.totalLeads;
                                              const addedCount = isCompanyAlignment ? item.totalCompaniesAdded : item.totalLeadsAdded;
                                              
                                              // Handle different status types for progress calculation
                                              switch(item?.status) {
                                                case 'validating':
                                                  // Show validation progress

                                                  const pendingEmailsCount = item?.pendingEmailsCount || 0;
                                                  const validatingTotalCount = isCompanyAlignment ? item.totalCompanies : item.totalLeads;
                                                  return validatingTotalCount > 0 ? ((validatingTotalCount - pendingEmailsCount) / validatingTotalCount) * 100 : 0;
                                                
                                                case 'done':
                                                case 'error':
                                                case 'No new leads found':
                                                  return 100; // Complete
                                                
                                                case 'inprogress':
                                                default:
                                                  // Show search progress
                                                  return totalCount > 0 ? ((addedCount || 0) / totalCount) * 100 : 0;
                                              }
                                            })()}
                                            sx={{
                                              height: 8,
                                              borderRadius: 5,
                                              backgroundColor: "#e0e0e0",
                                              "& .MuiLinearProgress-bar": {
                                                backgroundColor: (() => {
                                                  switch(item?.status) {
                                                    case 'done':
                                                    case 'No new leads found':
                                                      return "#5be057"; // Green for completed
                                                    case 'error':
                                                      return "#f44336"; // Red for error
                                                    case 'validating':
                                                      return "#ff9800"; // Orange for validating
                                                    case 'inprogress':
                                                    default:
                                                      return "#1976d2"; // Blue for in progress
                                                  }
                                                })(),
                                              },
                                            }}
                                          />
                                        </Box>
                                        <Typography
                                          sx={{
                                            fontSize: "12px",
                                            fontWeight: 500,
                                            color: "#000000",
                                            minWidth: "50px",
                                          }}
                                        >
                                          {item.status === 'No new leads found' 
                                            ? "" 
                                            : item.status === 'validating'
                                              ? calculateValidationTime(item.pendingEmailsCount || 0)
                                              : calculateEstimatedTime(
                                                  alignment === 'Companies' ? item.totalCompanies : item.totalLeads, 
                                                  Math.max(
                                                    alignment === 'Companies' ? (item.totalCompaniesAdded ?? 0) : (item.totalLeadsAdded ?? 0), 
                                                    item.dataLength ?? 0
                                                  )
                                                )
                                          }                                  
                                        </Typography>
                                      </Box>
                                    </TableCell>
                                    <TableCell align="left">
                                      <Typography
                                        sx={{
                                          fontSize: "13px",
                                          fontWeight: 500,
                                          lineHeight: "16px",
                                          letterSpacing: "0em",
                                          color:
                                            item?.dataLength === 0
                                              ? '#FFA500'
                                              : (item?.status === 'done' || item?.status === 'No new leads found')
                                                ? '#008000'
                                                : theme?.palette?.primary.primaryText
                                        }}
                                      >
<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                          {(() => {
                                            const isCompanyAlignment = alignment === 'Companies';
                                            const totalCount = isCompanyAlignment ? item?.totalCompanies : item?.totalLeads;
                                            const addedCount = isCompanyAlignment ? item?.totalCompaniesAdded : item?.totalLeadsAdded;
                                            const dataType = isCompanyAlignment ? 'companies' : 'people';
                                            
                                            switch(item?.status) {
                                              case 'inprogress':
                                                return item?.useBounce ? 'Searching & Preparing' : 'Searching';
                                              
                                              case 'validating':
                                                return 'Validating';
                                              
                                              case 'done':
                                                return 'Complete';
                                              
                                              case 'error':
                                                return 'Failed';
                                              
                                              case 'No new leads found':
                                                return 'No New Found';
                                              
                                              default:
                                                // Fallback for legacy statuses
                                                if ((item?.dataLength !== 0 && item?.dataLength === totalCount) || 
                                                    (item?.status === 'done' && item?.name === 'Enriched') ||
                                                    (item?.status === 'done')) {
                                                  return 'Completed';
                                                } else {
                                                  return 'Pending...';
                                                }
                                            }
                                          })()}
                                          
                                          {/* Info icon with tooltip for detailed information */}
                                          <Tooltip 
                                            title={(() => {
                                              const isCompanyAlignment = alignment === 'Companies';
                                              const totalCount = isCompanyAlignment ? item?.totalCompanies : item?.totalLeads;
                                              const addedCount = isCompanyAlignment ? item?.totalCompaniesAdded : item?.totalLeadsAdded;
                                              const dataType = isCompanyAlignment ? 'companies' : 'people';
                                              
                                              switch(item?.status) {
                                                case 'inprogress':
                                                  if (item?.useBounce) {
                                                    return `Preparing ${addedCount || 0} of ${totalCount || 0} ${dataType} for export`;
                                                  } else {
                                                    return `Preparing ${addedCount || 0} of ${totalCount || 0} ${dataType} for export`;
                                                  }
                                                
                                                case 'validating':
                                                  const pendingCount = item?.pendingEmailsCount || 0;
                                                  const validatedCount = totalCount - pendingCount;
                                                  return `Validating leads... ${validatedCount} of ${totalCount} ${dataType} done`;
                                                
                                                case 'done':
                                                  if (item?.useBounce) {
                                                    const validatedCount = item?.dataLength || 0;
                                                    const totalFound = addedCount || 0;
                                                    return `Ready to download! ${validatedCount} valid emails from ${totalFound} ${dataType}`;
                                                  } else {
                                                    return `Ready to download! ${addedCount || 0} ${dataType}`;
                                                  }
                                                
                                                case 'error':
                                                  if (item?.useBounce && (item?.totalBatchesCreated || 0) > 0) {
                                                    const validatedCount = item?.dataLength || 0;
                                                    return `Export failed. ${validatedCount} ${dataType} ready for download before error`;
                                                  } else {
                                                    return `Export failed. ${addedCount || 0} ${dataType} processed before error`;
                                                  }
                                                
                                                case 'No new leads found':
                                                  return (item?.dataLength === 0 || !item?.dataLength)
                                                    ? `Nothing new to export - you already have these ${dataType}`
                                                    : `${item?.dataLength} ${dataType} are ready out of ${totalCount || 0}. No more leads available.`;
                                                
                                                default:
                                                  return `Status: ${item?.status || 'Unknown'}`;
                                              }
                                            })()}
                                            arrow
                                            placement="top"
                                          >
                                            <InfoIcon 
                                              sx={{ 
                                                fontSize: '16px', 
                                                color: '#2196F3',
                                                cursor: 'pointer'
                                              }} 
                                            />
                                          </Tooltip>
                                        </Box>
                                      </Typography>
                                    </TableCell>
                                    <TableCell align='left'>
                                      {(item?.dataLength !== 0 || (item?.status === 'done' && item?.name === 'Enriched') || item?.status === 'No new leads found')
                                        ? (
                                          <>
                                            <Typography
                                              sx={{
                                                fontSize: '0.9em',
                                                fontWeight: 'bold',
                                                color: '#333'
                                              }}
                                            />
                                            {isFileDownloading && item?._id === selectedFileId ? (
                                              <CircularProgress size={25} />
                                            ) : (
                                              <IconButton
                                                sx={{ color: theme?.palette?.primary.primaryText }}
                                                onClick={() => handelDowloadCsv(item)}
                                                disabled={item.dataLength === 0}
                                              >
                                                <DownloadOutlined />
                                              </IconButton>
                                            )}
                                            {item.queryHash && (
                                              <IconButton
                                                sx={{ color: theme?.palette?.primary.primaryText }}
                                                onClick={() => handleViewAction(item)}
                                              >
                                                <VisibilityOutlined />
                                              </IconButton>
                                            )}
                                          </>
                                        )
                                        : (
                                          <Typography
                                            sx={{
                                              fontSize: '0.9em',
                                              fontWeight: 'bold',
                                              color: '#FFA500'
                                            }}
                                          >
                                            In Progress
                                          </Typography>
                                        )}
                                    </TableCell>
                                    <TableCell align='left'>
                                      {item.status === 'pending'
                                        ? (
                                          <Typography
                                            sx={{
                                              fontSize: '0.9em',
                                              fontWeight: 'bold',
                                              color: '#333'
                                            }}
                                          >
                                            {item.dataLength ?? 0} / {alignment === 'Companies' ? (item.totalCompanies || 0) : (item.totalLeads || 0)}
                                          </Typography>
                                        )
                                        : (
                                          <>
                                            <Typography
                                              sx={{
                                                fontSize: '0.9em',
                                                fontWeight: 'bold',
                                                color: '#333'
                                              }}
                                            >
                                              {item.dataLength ?? 0} /{' '}
                                              {alignment === 'Companies'
                                                  ? item?.totalCompanies
                                                    ? item?.totalCompanies
                                                    : item?.companyIds?.length
                                                      ? item?.companyIds?.length
                                                      : item?.dataLength
                                                  : item?.totalLeads
                                                    ? item?.totalLeads
                                                    : item?.leadIds?.length
                                                      ? item?.leadIds?.length
                                                      : item?.dataLength
                                                }
                                            </Typography>
                                          </>
                                        )}
                                    </TableCell>
                                  </TableRow>
                                ))
                              )}
                            </TableBody>
                          ) : (
                            <TableBody>
                              {downloadFiles?.map((item) =>
                                (item.status === 'done' || item.status === 'No new leads found')
                                  ? (
                                    <TableRow
                                      key={item._id}
                                      sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                                    >
                                      <TableCell component='th' scope='row'>
                                        <Typography
                                          sx={{
                                            fontSize: '13px',
                                            fontWeight: 500,
                                            lineHeight: '16px',
                                            letterSpacing: '0em',
                                            color: alpha(theme.palette.primary.main, 0.8)
                                          }}
                                        >
                                          {item.name}
                                        </Typography>
                                      </TableCell>
                                      <TableCell align='left'>
                                        <Typography
                                          sx={{
                                            fontSize: '13px',
                                            fontWeight: 500,
                                            lineHeight: '16px',
                                            letterSpacing: '0em',
                                            color: alpha(theme.palette.primary.main, 0.8)
                                          }}
                                        >
                                          {moment(item.createdAt).format('MM/DD/YYYY HH:mm')}
                                        </Typography>
                                      </TableCell>
                                      <TableCell align='left'>
                                        <Typography
                                          sx={{
                                            fontSize: '13px',
                                            fontWeight: 500,
                                            lineHeight: '16px',
                                            letterSpacing: '0em',
                                            color:
                                              item.status === 'pending'
                                                ? '#FFA500'
                                                : (item.status === 'done' || item.status === 'No new leads found')
                                                  ? '#008000'
                                                  : `${theme?.palette.primary.primaryText}`
                                          }}
                                        >
                                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                          {item.status === 'pending'
                                            ? 'Pending'
                                            : (item.status === 'done' || item.status === 'No new leads found')
                                              ? 'Completed'
                                              : ''}
                                          {item.status === 'No new leads found' && (
                                            <Tooltip 
                                              title={
                                                item.dataLength === 0
                                                  ? `All ${alignment === 'Companies' ? item.totalCompanies : item.totalLeads} matches were already in your history — no new leads to download.`
                                                  : `${item.dataLength} ${alignment === 'Companies' ? 'companies' : 'leads'} are ready out of ${alignment === 'Companies' ? item.totalCompanies : item.totalLeads}. No more leads available.`
                                              }      
                                              arrow
                                              placement="top"
                                            >
                                              <InfoIcon 
                                                sx={{ 
                                                  fontSize: '16px', 
                                                  color: '#2196F3',
                                                  cursor: 'pointer'
                                                }} 
                                              />
                                            </Tooltip>
                                          )}
                                        </Box>
                                        </Typography>
                                      </TableCell>
                                      <TableCell align='left'>
                                        {item.status === 'pending'
                                          ? (
                                            <Typography
                                              sx={{
                                                fontSize: '0.9em',
                                                fontWeight: 'bold',
                                                color: '#333'
                                              }}
                                            >
                                              {item?.dataLength ?? 0} / {item?.leadIds?.length ?? 0}
                                            </Typography>
                                          )
                                          : (
                                            <IconButton
                                              sx={{
                                                color: alpha(theme.palette.primary.main, 0.8)
                                              }}
                                            >
                                              <AddCircleOutlineOutlinedIcon />
                                            </IconButton>
                                          )}
                                      </TableCell>
                                    </TableRow>
                                  )
                                  : (
                                    ''
                                  )
                              )}
                            </TableBody>
                          )}
                        </Table>
                      </TableContainer>
                      {downloadFiles?.length > 0 && leadCreditTab === "download summary" && (
                        <Box sx={{ display: "flex", justifyContent: "center", width: "100%" }}>
                          <Pagination
                            page={page}
                            setPage={setPage}
                            total={totalPages}
                            length={totalFiles}
                            limit={limit}
                            handleLimitChange={handleLimitChange}
                          />
                        </Box>
                      )}
                    </Box>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      padding: "12px 16px",
                      backgroundColor: "#f0f7ff",
                      borderRadius: "4px",
                      marginTop: "16px",
                      marginBottom: "16px",
                    }}
                  >
                    <InfoIcon sx={{ color: "#1976d2", marginRight: "8px" }} />
                    <Typography>
                      Leads you've already downloaded{" "}
                      <span style={{ color: "#d32f2f", fontWeight: 600 }}>won't be included</span>{" "}
                      in your new downloads. You'll find them in the "Saved" tab.
                    </Typography>
                  </Box>
                </Box>
              </Dialog>

              <Dialog
                open={isImportLeadsDialogOpen}
                onClose={handleCloseOpenImportLeadsDialog}
                fullWidth
                maxWidth="md"
                sx={{ backgroundColor: "rgba(4, 4, 30, 0.5)" }}
                fullScreen={isMobile}
              >
                <DialogTitle>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      width: "100%",
                    }}
                  >
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "flex-start",
                        flexDirection: "column",
                      }}
                    >
                      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                        <Typography
                          sx={{
                            fontSize: "20px",
                            fontWeight: 700,
                            lineHeight: "28px",
                            color: alpha(theme.palette.primary.main, 0.8),
                          }}
                        >
                          {listType === "email" ? "Import Leads" : "Import Leads"}
                        </Typography>
                        {activeStep !== 0 && (
                          <>
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                mr: 0.5,
                              }}
                            >
                              <ArrowRight />
                            </Box>
                          </>
                        )}
                        {activeStep === 1 ? (
                          <>
                            <Typography
                              sx={{
                                fontSize: "16px",
                                fontWeight: 700,
                                lineHeight: "28px",
                                color: "#8181B0",
                              }}
                            >
                              Import CSV File
                            </Typography>
                          </>
                        ) : activeStep === 2 ? (
                          <>
                            <Typography
                              sx={{
                                fontSize: "16px",
                                fontWeight: 700,
                                lineHeight: "28px",
                                color: "#8181B0",
                              }}
                            >
                              {listType === "email"
                                ? "Input Emails Manually"
                                : "Input Domains Manually"}
                            </Typography>
                          </>
                        ) : activeStep === 3 ? (
                          <>
                            <Typography
                              sx={{
                                fontSize: "16px",
                                fontWeight: 700,
                                lineHeight: "28px",
                                color: "#8181B0",
                              }}
                            >
                              Utilize Google Sheets
                            </Typography>
                          </>
                        ) : null}
                      </Box>

                      {activeStep === 0 ? (
                        <>
                          <Typography
                            sx={{
                              fontSize: "13px",
                              fontWeight: 400,
                              lineHeight: "20px",
                              color: "#8181B0",
                              mt: 1,
                            }}
                          >
                            <Box display="flex" alignItems="center">
                              {listType === "email"
                                ? "Choose one of the methods listed below to effortlessly import emails."
                                : "Choose one of the methods listed below to effortlessly import domains."}
                              <Tooltip title="You can access the Enriched Leads from Download Summary and can download it for offline use.">
                                <InfoIcon sx={{ height: "18px", width: "18px", ml: 1 }} />
                              </Tooltip>
                            </Box>
                          </Typography>
                        </>
                      ) : (
                        <>
                          <Typography
                            sx={{
                              fontSize: "13px",
                              fontWeight: 400,
                              lineHeight: "20px",
                              color: "#8181B0",
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              mt: 1,
                              cursor: "pointer",
                            }}
                            onClick={() => {
                              setActiveStep(0);
                            }}
                          >
                            <Box
                              sx={{
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                mr: 1,
                              }}
                            >
                              <ArrowLeftIconBlue color="#8181B0" />
                            </Box>
                            Select a Different Method
                          </Typography>
                        </>
                      )}
                    </Box>
                    <IconButton
                      sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}
                      onClick={handleCloseOpenImportLeadsDialog}
                    >
                      <EACloseIcon />
                    </IconButton>
                  </Box>
                </DialogTitle>
                <DialogContent>
                  {activeStep === 0 ? (
                    <>
                      <Box
                        sx={{
                          display: "flex",
                          flexDirection: { xs: "column", sm: "row" },
                          justifyContent: "space-between",
                          alignItems: "center",
                          rowGap: 2,
                        }}
                      >
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "flex-start",
                            cursor: "pointer",
                            width: "100%",
                            p: 3,
                            border: "1px solid #00AA38",
                            flexDirection: "column",
                            height: "100%",
                            backgroundColor: "#fff",
                            borderRadius: "12px",
                            boxShadow: "0px 12px 15px 0px #4B71970D",
                            marginRight: !isMobile ? "12px" : "0px",
                          }}
                          onClick={() => {
                            setActiveStep(1);
                          }}
                        >
                          <Box
                            sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}
                          >
                            <BulkUploadIcon />
                          </Box>

                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "flex-start",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "14px",
                                fontWeight: 700,
                                lineHeight: "26px",
                                color: alpha(theme.palette.primary.main, 0.8),
                                mt: 1.5,
                              }}
                            >
                              Upload CSV
                            </Typography>
                          </Box>
                        </Box>
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "flex-start",
                            cursor: "pointer",
                            width: "100%",
                            p: 3,
                            border: "1px solid #0071F6",
                            flexDirection: "column",
                            height: "100%",
                            backgroundColor: "#fff",
                            borderRadius: "12px",
                            boxShadow: "0px 12px 15px 0px #4B71970D",
                            marginLeft: !isMobile ? "12px" : "0px",
                          }}
                          onClick={() => {
                            setActiveStep(3);
                          }}
                        >
                          <Google />
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "flex-start",
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: "14px",
                                fontWeight: 700,
                                lineHeight: "26px",
                                color: alpha(theme.palette.primary.main, 0.8),
                                mt: 1.5,
                              }}
                            >
                              Use Google Sheets
                            </Typography>
                          </Box>
                        </Box>
                      </Box>
                    </>
                  ) : activeStep === 1 ? (
                    <CsvImport
                      listType={listType}
                      setSnackbarOpen={setSnackbarOpen}
                      setSnackbarMsg={setSnackbarMsg}
                      onLeadsCreate={onLeadsCreate}
                      leadFinder={leadFinder}
                      setLeadsData={handleLeadsUpdate}
                      bounceCredits={bounceCredits}
                    />
                  ) : activeStep === 3 ? (
                    <GoogleSheetImport
                      listType={listType}
                      setSnackbarOpen={setSnackbarOpen}
                      setSnackbarMsg={setSnackbarMsg}
                      onLeadsCreate={onLeadsCreate}
                      leadFinder={leadFinder}
                      setLeadsData={handleLeadsUpdate}
                      bounceCredits={bounceCredits}
                    />
                  ) : null}
                </DialogContent>
              </Dialog>
              <Dialog open={openDialog}>
                <ExportCsvDialog
                  openDialog={openDialog}
                  handleCloseDialog={handleCloseDialog}
                  handleDownloadCsvClick={handleDownloadCsvClick}
                  verifyLeads={verifyLeads}
                  setVerifyLeads={setVerifyLeads}
                  list={false}
                  setListId={setListId}
                  listId={listId}
                  listReq={false}
                  selectedList={null}
                  alignment={alignment}
                />
              </Dialog>

              <Dialog open={openListDialog}>
                <ExportCsvDialog
                  openDialog={openListDialog}
                  handleCloseDialog={handleCloseListDialog}
                  handleDownloadCsvClick={handleDownloadCsvClick}
                  verifyLeads={verifyLeads}
                  setVerifyLeads={setVerifyLeads}
                  list={true}
                  setListId={setListId}
                  listId={listId}
                  listReq={false}
                  selectedList={null}
                  alignment={alignment}
                />
              </Dialog>
            </>
          ),
          unverified: <VerifyEmailAddressPage secondary />,
          loading: "",
        }[verified]
      }
    </>
  );
});
export default MainComponent;