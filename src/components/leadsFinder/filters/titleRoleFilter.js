import React, { useState, useEffect } from "react";
import {
  Paper,
  IconButton,
  Typography,
  Radio,
  Button,
  Checkbox,
  InputBase,
  Box,
  Collapse,
  TextField,
  Chip,
} from "@mui/material";
import {
  KeyboardArrowDown,
  KeyboardArrowUp,
  Close,
  Folder,
  Add as Plus,
  Remove as Minus,
} from "@mui/icons-material";
import { jobTitles } from "src/assets/data.js";

// Same data structure as before
const departmentData = {
  Engineering: {
    "Software Engineering": {
      "Frontend Developer": { count: "1.2M" },
      "Backend Developer": { count: "890K" },
      "Full Stack Developer": { count: "750K" },
      "DevOps Engineer": { count: "500K" },
    },
    "Hardware Engineering": {
      "Hardware Designer": { count: "300K" },
      "Embedded Systems": { count: "250K" },
    },
  },
  Business: {
    "C-Suite": {
      CEO: { count: "150K" },
      CTO: { count: "120K" },
      CFO: { count: "100K" },
      COO: { count: "90K" },
    },
    Management: {
      "Project Manager": { count: "800K" },
      "Product Manager": { count: "600K" },
      "Engineering Manager": { count: "400K" },
    },
  },
  Design: {
    "UX/UI": {
      "UX Designer": { count: "400K" },
      "UI Designer": { count: "350K" },
      "Product Designer": { count: "300K" },
    },
    "Graphic Design": {
      "Brand Designer": { count: "250K" },
      "Visual Designer": { count: "200K" },
    },
  },
};

const formattedTitles = jobTitles.map((title, index) => ({
  id: index,
  title: title.charAt(0).toUpperCase() + title.slice(1),
  count: "1K", // Default count
}));

const groupedTitles = formattedTitles.reduce((acc, title) => {
  const firstLetter = title.title[0].toUpperCase();
  if (!acc[firstLetter]) {
    acc[firstLetter] = [];
  }
  acc[firstLetter].push(title);
  return acc;
}, {});

const managementLevels = [
  { title: "Owner", count: "2.3M" },
  { title: "Founder", count: "1.2M" },
  { title: "C-Suite", count: "243K" },
  { title: "Partner", count: "210.9M" },
  { title: "VP", count: "41.3M" },
  { title: "Head", count: "41.3M" },
  { title: "Director", count: "1.1M" },
  { title: "Manager", count: "2.3M" },
  { title: "Senior", count: "4.4M" },
  { title: "Entry", count: "1K" },
  { title: "Intern", count: "1K" },
];

const managementTitles = formattedTitles.filter(
  (job) =>
    job.title.toLowerCase().includes("manager") ||
    job.title.toLowerCase().includes("director") ||
    job.title.toLowerCase().includes("lead")
);

const TitleRoleFilter = ({ handleFilterChange, clear, setClear, value }) => {
  // State management
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isKnown, setIsKnown] = useState(false);
  const [isUnknown, setIsUnknown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [excludeSearchQuery, setExcludeSearchQuery] = useState("");
  const [showExclude, setShowExclude] = useState(false);
  const [isIncludeDropdownOpen, setIsIncludeDropdownOpen] = useState(false);
  const [isExcludeDropdownOpen, setIsExcludeDropdownOpen] = useState(false);
  const [isManagementOpen, setIsManagementOpen] = useState(false);
  const [isDepartmentOpen, setIsDepartmentOpen] = useState(false);
  const [selectedTitles, setSelectedTitles] = useState(() => {
    if (!value.current_title) return {};
    let obj = {};
    value.current_title.forEach((title) => { obj[title.charAt(0).toUpperCase() + title.slice(1)] = true });
    return obj
  });
  const [excludedTitles, setExcludedTitles] = useState({});
  const [selectedManagement, setSelectedManagement] = useState({});
  const [expandedDepartments, setExpandedDepartments] = useState({});

  useEffect(() => {
    if (!value.current_title) return;
    let obj = {};
    value.current_title.forEach((title) => { obj[title.charAt(0).toUpperCase() + title.slice(1)] = true });
    setSelectedTitles(obj)
  }, [value])
  
  // Effect for filter changes
  useEffect(() => {
    if (handleFilterChange) {
      handleFilterChange(
        "current_title",
        Object.keys(selectedTitles).map((item) => item.toLowerCase())
      );
    }
  }, [selectedTitles]);

  useEffect(() => {
    if (clear) {
      clearSelections("all");
      setClear(false);
    }
  }, [clear, setClear]);

  // Click outside handler
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".dropdown-container")) {
        setIsIncludeDropdownOpen(false);
        setIsExcludeDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Helper functions
  const getTotalSelections = () => {
    const titleCount = Object.values(selectedTitles).filter(Boolean).length;
    const managementCount = Object.values(selectedManagement).filter(Boolean).length;
    return titleCount + managementCount;
  };

  const getManagementSelections = () => {
    return Object.values(selectedManagement).filter(Boolean).length;
  };

  const getDepartmentSelections = () => {
    return Object.values(selectedTitles).filter(Boolean).length;
  };

  // Clear functions
  const clearSelections = (type) => {
    switch (type) {
      case "management":
        setSelectedManagement({});
        break;
      case "department":
        setSelectedTitles({});
        break;
      case "all":
        setSelectedTitles({});
        setSelectedManagement({});
        break;
    }
  };

  // Search and filter functions
  const getFilteredJobs = (query, isExclude = false) => {
    return formattedTitles.filter(
      (job) =>
        job.title.toLowerCase().includes(query.toLowerCase()) &&
        (!isExclude ? !excludedTitles[job.title] : !selectedTitles[job.title])
    );
  };

  // Handler functions
  const handleTitleSelect = (title, isExclude = false) => {
    if (isExclude) {
      setExcludedTitles((prev) => ({
        ...prev,
        [title]: !prev[title],
      }));
    } else {
      setSelectedTitles((prev) => ({
        ...prev,
        [title]: !prev[title],
      }));
    }
  };

  const toggleDepartment = (dept) => {
    setExpandedDepartments((prev) => ({
      ...prev,
      [dept]: !prev[dept],
    }));
  };

  // Render functions
  const renderSearchDropdown = (isExclude = false) => {
    const query = isExclude ? excludeSearchQuery : searchQuery;
    const filteredJobs = getFilteredJobs(query, isExclude);

    return (
      <Paper
        elevation={3}
        sx={{
          position: "absolute",
          width: "100%",
          mt: 1,
          zIndex: 20,
          maxHeight: "192px",
          overflow: "auto",
        }}
      >
        {filteredJobs.map((job) => (
          <Box
            key={job.title}
            sx={{
              p: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              cursor: "pointer",
              "&:hover": {
                bgcolor: "action.hover",
              },
            }}
            onClick={() => handleTitleSelect(job.title, isExclude)}
          >
            <Box sx={{ display: "flex", alignItems: "center" }}>
              <Checkbox checked={job.isSelected || false} size="medium" />
              <Typography>{job.title}</Typography>
            </Box>
            {/* <Typography variant="body2" color="text.secondary">
              {job.count}
            </Typography> */}
          </Box>
        ))}
        {filteredJobs.length === 0 && (
          <Box sx={{ p: 2, textAlign: "center", color: "text.secondary" }}>No results found</Box>
        )}
      </Paper>
    );
  };

  return (
    <Paper
      sx={{
        width: "100%",
        p: 1,
        boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
        mb: "13px",
        border: "1px solid var(--Border-Light, #E4E4E5)",
        borderRadius: 2,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",

          cursor: "pointer",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <Folder sx={{ fontSize: 22, color: "#3F4FF8" }} />
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "15px" }}>
            Title / Role
          </Typography>
          {getTotalSelections() > 0 && (
            <Box
              sx={{
                background: " #3F4FF8",

                display: "flex",
                alignItems: "center",

                color: "white",
                borderRadius: "6px",
                padding: "4px 8px",
                fontSize: "12px",
                fontWeight: 700,
              }}
            >
              {getTotalSelections()}
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  clearSelections("all");
                }}
                sx={{
                  color: "white",
                  p: 0,
                  ml: 0.5,
                  "&:hover": { color: "#90caf9" },
                }}
              >
                <Close sx={{ fontSize: 14 }} />
              </IconButton>
            </Box>
          )}
        </Box>
        <IconButton size="small" onClick={() => setIsPanelOpen(!isPanelOpen)}>
          {isPanelOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
        </IconButton>
      </Box>

      <Collapse in={isPanelOpen}>
        <Box sx={{ mb: 2 }}>
          {/* Include Section */}

          <Box sx={{ mb: 2 }}>
            <Box sx={{ border: " 1px solid #D7D9E6", p: 2, borderRadius: 2, mx: "10px", my: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                <Box
                  sx={{
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    border: "2px solid #1976d2",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Box
                    sx={{
                      width: 8,
                      height: 8,
                      borderRadius: "50%",
                      bgcolor: "#1976d2",
                    }}
                  />
                </Box>
                <Typography sx={{ fontWeight: 700, fontSize: "14px" }}>Include</Typography>
              </Box>

              {/* Include Search */}
              <Box className="dropdown-container" sx={{ position: "relative" }}>
                <Paper
                  variant="outlined"
                  onClick={() => setIsIncludeDropdownOpen(!isIncludeDropdownOpen)}
                  sx={{
                    border: "1px solid #E4E4E5",
                    borderRadius: "8px",
                    p: 1,
                    cursor: "pointer",
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 1,
                    minHeight: "40px",
                  }}
                >
                  {Object.entries(selectedTitles)
                    .filter(([_, isSelected]) => isSelected)
                    .map(([title]) => (
                      <Chip
                        key={title}
                        label={title}
                        size="small"
                        onDelete={(e) => {
                          e.stopPropagation();
                          handleTitleSelect(title);
                        }}
                        sx={{
                          background: " #E6F0FF",
                          borderRadius: "43px",
                          border: "1px solid #3F4FF836",
                          color: "black",
                          fontSize: "14px",
                          fontWeight: 500,
                        }}
                      />
                    ))}
                  <InputBase
                    placeholder={
                      Object.values(selectedTitles).filter(Boolean).length === 0
                        ? "Search for job titles"
                        : ""
                    }
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsIncludeDropdownOpen(true);
                    }}
                    sx={{
                      flex: 1,
                      minWidth: "100px",
                      fontSize: "14px",
                      fontWeight: 500,
                    }}
                  />
                  <KeyboardArrowDown
                    sx={{
                      position: "absolute",
                      right: 8,
                      top: "50%",
                      transform: "translateY(-50%)",
                      color: "action.active",
                    }}
                  />
                </Paper>
                {isIncludeDropdownOpen && renderSearchDropdown()}
              </Box>

              {/* Exclude Section */}
              <Button
                onClick={() => setShowExclude(!showExclude)}
                endIcon={showExclude ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                sx={{
                  mt: 1,
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: "13px",
                  p: 0,
                  minWidth: 0,
                  color: "primary.main",
                  "&:hover": {
                    background: "none",
                  },
                }}
              >
                Exclude job titles
              </Button>

              {showExclude && (
                <Box className="dropdown-container" sx={{ position: "relative", mt: 1.5 }}>
                  <Box sx={{ gap: 1 }}>
                    <Typography sx={{ fontWeight: 500, mb: "5px", fontSize: "14px" }}>
                      Exclude
                    </Typography>
                  </Box>
                  <Paper
                    variant="outlined"
                    onClick={() => setIsExcludeDropdownOpen(!isExcludeDropdownOpen)}
                    sx={{
                      border: " 1px solid #E4E4E5",
                      borderRadius: "8px",
                      p: 1,
                      cursor: "pointer",
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 1,
                      minHeight: "40px",
                    }}
                  >
                    {Object.entries(excludedTitles)
                      .filter(([_, isExcluded]) => isExcluded)
                      .map(([title]) => (
                        <Chip
                          key={title}
                          label={title}
                          size="small"
                          onDelete={(e) => {
                            e.stopPropagation();
                            handleTitleSelect(title, true);
                          }}
                          sx={{
                            background: "#FF494921",

                            border: "1px solid #FF454540",
                            borderRight: "43px",
                            fontWeight: 500,
                            color: "black",
                            padding: "4px 12px",
                            borderRadius: "16px",
                            fontSize: "14px",
                            display: "flex",
                            alignItems: "center",
                            gap: 0.5,
                          }}
                        />
                      ))}
                    <InputBase
                      placeholder={
                        Object.values(excludedTitles).filter(Boolean).length === 0
                          ? "Search for job titles to exclude"
                          : ""
                      }
                      value={excludeSearchQuery}
                      onChange={(e) => setExcludeSearchQuery(e.target.value)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsExcludeDropdownOpen(true);
                      }}
                      sx={{
                        flex: 1,
                        minWidth: "100px",
                        fontSize: "12px",
                      }}
                    />
                    <KeyboardArrowDown
                      sx={{
                        mt: "10px",
                        position: "absolute",
                        right: 8,
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "action.active",
                      }}
                    />
                  </Paper>
                  {isExcludeDropdownOpen && renderSearchDropdown(true)}
                </Box>
              )}
            </Box>
            {/* Known/Unknown Options */}
            {/* <Box sx={{ my: 2, mx: "10px" }}>
              <Paper
                sx={{
                  border: " 1px solid #E4E4E5",
                  p: 1,

                  bgcolor: "grey.50",
                  mb: 1,
                  cursor: "pointer",
                  "&:hover": {
                    bgcolor: "action.hover",
                  },
                }}
                onClick={() => setIsKnown(!isKnown)}
              >
                <Box sx={{ display: "flex", alignItems: "center", background: "#F2F4F6" }}>
                  <Radio checked={isKnown} size="medium" />
                  <Typography sx={{ fontSize: "14px", fontWeight: 500 }}>Is known</Typography>
                </Box>
              </Paper>

              <Paper
                sx={{
                  border: " 1px solid #E4E4E5",
                  p: 1,
                  bgcolor: "grey.50",
                  cursor: "pointer",
                  bgcolor: "#F2F4F6",
                  "&:hover": {
                    bgcolor: "action.hover",
                  },
                }}
                onClick={() => setIsUnknown(!isUnknown)}
              >
                <Box sx={{ display: "flex", alignItems: "center", background: "#F2F4F6" }}>
                  <Radio checked={isUnknown} size="medium" />
                  <Typography>Is unknown</Typography>
                </Box>
              </Paper>
            </Box> */}

            {/* Management Level Section */}
            <Box sx={{ mb: 2, mx: "10px" }}>
              <Paper
                sx={{
                  border: " 1px solid #E4E4E5",
                  p: 1,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",

                  "&:hover": {
                    bgcolor: "action.hover",
                  },
                }}
                onClick={() => setIsManagementOpen(!isManagementOpen)}
              >
                <Typography color="text.secondary">Management Level</Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  {getManagementSelections() > 0 && (
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        clearSelections("management");
                      }}
                      sx={{
                        color: "primary.main",
                        textTransform: "none",
                        minWidth: "auto",
                        p: 0,
                      }}
                    >
                      Clear ({getManagementSelections()})
                    </Button>
                  )}
                  <KeyboardArrowDown
                    sx={{
                      transform: isManagementOpen ? "rotate(180deg)" : "none",
                      transition: "transform 0.2s",
                    }}
                  />
                </Box>
              </Paper>

              <Collapse in={isManagementOpen}>
                <Paper
                  sx={{
                    mt: 1,
                    maxHeight: "240px",
                    overflow: "auto",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  {managementTitles.map((level) => (
                    <Box
                      key={level.title}
                      sx={{
                        p: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        cursor: "pointer",
                        "&:hover": {
                          bgcolor: "action.hover",
                        },
                      }}
                      onClick={() => {
                        setSelectedManagement((prev) => ({
                          ...prev,
                          [level.title]: !prev[level.title],
                        }));
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Checkbox checked={selectedManagement[level.title] || false} size="small" />
                        <Typography>{level.title}</Typography>
                      </Box>
                      {/* <Typography variant="body2" color="text.secondary">
                        {level.count}
                      </Typography> */}
                    </Box>
                  ))}
                </Paper>
              </Collapse>
            </Box>

            {/* Department & Job Function Section */}
            <Box sx={{ mb: 2, mx: "10px" }}>
              <Paper
                sx={{
                  border: " 1px solid #E4E4E5",
                  p: 1,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  "&:hover": {
                    bgcolor: "action.hover",
                  },
                }}
                onClick={() => setIsDepartmentOpen(!isDepartmentOpen)}
              >
                <Typography color="text.secondary">Department & Job Function</Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  {getDepartmentSelections() > 0 && (
                    <Button
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        clearSelections("department");
                      }}
                      sx={{
                        color: "primary.main",
                        textTransform: "none",
                        minWidth: "auto",
                        p: 0,
                      }}
                    >
                      Clear ({getDepartmentSelections()})
                    </Button>
                  )}
                  <KeyboardArrowDown
                    sx={{
                      transform: isDepartmentOpen ? "rotate(180deg)" : "none",
                      transition: "transform 0.2s",
                    }}
                  />
                </Box>
              </Paper>

              <Collapse in={isDepartmentOpen}>
                <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 1 }}>
                  {Object.entries(departmentData).map(([dept, categories]) => (
                    <Paper
                      key={dept}
                      sx={{
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      <Box
                        sx={{
                          p: 1,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          cursor: "pointer",
                          bgcolor: "grey.50",
                          "&:hover": {
                            bgcolor: "action.hover",
                          },
                        }}
                        onClick={() => toggleDepartment(dept)}
                      >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                          <Box
                            sx={{
                              width: 20,
                              height: 20,
                              border: "1px solid",
                              borderColor: "primary.main",
                              borderRadius: 1,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {expandedDepartments[dept] ? (
                              <Minus sx={{ fontSize: 14, color: "primary.main" }} />
                            ) : (
                              <Plus sx={{ fontSize: 14, color: "primary.main" }} />
                            )}
                          </Box>
                          <Typography sx={{ fontWeight: 700, fontSize: "14px" }}>{dept}</Typography>
                        </Box>
                        <KeyboardArrowDown
                          sx={{
                            fontSize: 14,
                            transform: expandedDepartments[dept] ? "rotate(180deg)" : "none",
                            transition: "transform 0.2s",
                          }}
                        />
                      </Box>

                      <Collapse in={expandedDepartments[dept]}>
                        <Box sx={{ p: 1 }}>
                          {Object.entries(categories).map(([category, jobs]) => (
                            <Box key={category} sx={{ ml: 2, mb: 1 }}>
                              <Typography sx={{ fontWeight: 700, fontSize: "14px", mb: 0.5 }}>
                                {category}
                              </Typography>
                              {Object.entries(jobs).map(([job, { count }]) => (
                                <Box
                                  key={job}
                                  sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "space-between",
                                    p: 0.5,
                                    cursor: "pointer",
                                    "&:hover": {
                                      bgcolor: "action.hover",
                                    },
                                  }}
                                  onClick={() => handleTitleSelect(job)}
                                >
                                  <Box sx={{ display: "flex", alignItems: "center" }}>
                                    <Checkbox
                                      checked={selectedTitles[job] || false}
                                      size="medium"
                                    />
                                    <Typography sx={{ fontWeight: 500, fontSize: "13px" }}>
                                      {job}
                                    </Typography>
                                  </Box>
                                  <Typography variant="body2" color="text.secondary">
                                    {count}
                                  </Typography>
                                </Box>
                              ))}
                            </Box>
                          ))}
                        </Box>
                      </Collapse>
                    </Paper>
                  ))}
                </Box>
              </Collapse>
            </Box>
          </Box>
        </Box>
      </Collapse>
    </Paper>
  );
};

export default TitleRoleFilter;
