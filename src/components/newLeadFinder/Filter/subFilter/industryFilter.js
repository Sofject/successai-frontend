import React, { useEffect, useState } from "react";
import {
  Paper,
  IconButton,
  Typography,
  Radio,
  Button,
  Checkbox,
  InputBase,
  Box,
  Divider,
} from "@mui/material";
import {
  KeyboardArrowDown,
  KeyboardArrowUp,
  Close,
  Settings as IndustryIcon,
} from "@mui/icons-material";
import { industryData } from "src/assets/data.js";

const industries = industryData.map((industry, index) => ({
  id: index + 1,
  value: industry.toLowerCase().replace(/[^a-zA-Z0-9]/g, "_"),
  label: industry,
}));

const IndustryFilter = ({ handleFilterChange, clear, setClear, value }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isIncludeDropdownOpen, setIsIncludeDropdownOpen] = useState(false);
  const [isExcludeDropdownOpen, setIsExcludeDropdownOpen] = useState(false);
  const [includeSearchQuery, setIncludeSearchQuery] = useState("");
  const [excludeSearchQuery, setExcludeSearchQuery] = useState("");
  const [selectedIndustries, setSelectedIndustries] = useState(() => {
    if (!value.industry_name) return []
    return value.industry_name.map((industry) => industries.find(i => i.label === industry));
  });
  const [excludedIndustries, setExcludedIndustries] = useState([]);
  const [selectedOption, setSelectedOption] = useState("include");
  const [filterType, setFilterType] = useState("include");

  useEffect(() => {
    if (clear) {
      clearAllIndustries();
      setClear(false);
    }
  }, [clear, setClear]);

  useEffect(() => {
    if (!value.industry_name) return;
    setSelectedIndustries(value.industry_name.map((industry) => industries.find(i => i.label === industry)))
  }, [value])

  const filteredIncludeOptions = industries.filter(
    (option) =>
      option.label.toLowerCase().includes(includeSearchQuery.toLowerCase()) &&
      !selectedIndustries.find((ind) => ind.id === option.id) &&
      !excludedIndustries.find((ind) => ind.id === option.id)
  );

  const filteredExcludeOptions = industries.filter(
    (option) =>
      option.label.toLowerCase().includes(excludeSearchQuery.toLowerCase()) &&
      !selectedIndustries.find((ind) => ind.id === option.id) &&
      !excludedIndustries.find((ind) => ind.id === option.id)
  );

  const handleIndustrySelect = (industry) => {
    const newSelected = selectedIndustries.includes(industry)
      ? selectedIndustries.filter((ind) => ind !== industry)
      : [...selectedIndustries, industry];

    setSelectedIndustries(newSelected);
    setIncludeSearchQuery("");
    handleFilterChange(
      "industry_name",
      newSelected.map((ind) => ind.label)
    );
  };

  const handleExcludeSelect = (industry) => {
    const newExcluded = excludedIndustries.includes(industry)
      ? excludedIndustries.filter((ind) => ind !== industry)
      : [...excludedIndustries, industry];

    setExcludedIndustries(newExcluded);
    setExcludeSearchQuery("");

    handleFilterChange(
      "department",
      newExcluded.map((ind) => ind.label)
    );
  };

  const clearAllIndustries = (e) => {
    e?.stopPropagation();
    setSelectedIndustries([]);
    setExcludedIndustries([]);
    setIncludeSearchQuery("");
    setExcludeSearchQuery("");

    handleFilterChange("industry_name", []);
  };

  const getFilteredIndustries = () => {
    if (filterType === "include") {
      return selectedIndustries;
    } else if (filterType === "exclude") {
      return excludedIndustries;
    }
    return [];
  };

  const getIndustryChipStyle = (isExcluded) => {
    return {
      backgroundColor: isExcluded ? "#FEE2E2" : "rgba(79, 70, 229, 0.1)",
      color: isExcluded ? "#EF4444" : "primary.main",
      padding: "4px 12px",
      borderRadius: "16px",
      fontSize: "12px",
      display: "flex",
      alignItems: "center",
      gap: 0.5,
      position: "relative",
      "&::after": isExcluded
        ? {
            content: '""',
            position: "absolute",
            left: 0,
            right: 0,
            top: "50%",
            borderBottom: "1px solid #EF4444",
          }
        : {},
    };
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
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1,
        }}
      >
        {/* Header */}
        <Box
          sx={{
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
          onClick={() => setIsPanelOpen(!isPanelOpen)}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <IndustryIcon sx={{ fontSize: 22, color: "#3F4FF8" }} />
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "15px" }}>
              Industry
            </Typography>
            {(selectedIndustries.length > 0 || excludedIndustries.length > 0) && (
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  color: "white",
                  borderRadius: "6px",
                  padding: "4px 8px",
                  fontSize: "12px",
                  background: " #3F4FF8",
                  fontWeight: 700,
                }}
              >
                {selectedIndustries.length + excludedIndustries.length}
                <IconButton
                  size="small"
                  onClick={clearAllIndustries}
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
          <IconButton size="small">
            {isPanelOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
          </IconButton>
        </Box>

        {/* Selected Industries Display when panel is closed */}
        {!isPanelOpen && (selectedIndustries.length > 0 || excludedIndustries.length > 0) && (
          <>
            <Divider sx={{ my: 1 }} />
            {selectedIndustries.length > 0 && (
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                  alignItems: "center",
                }}
              >
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Include
                </Typography>
                {selectedIndustries.map((ind) => (
                  <Box
                    key={ind.id}
                    sx={{
                      background: "#E6F0FF",
                      border: " 1px solid #1565c0",
                      color: "black",
                      padding: "4px 12px",
                      borderRadius: "43px",
                      fontSize: "14px",
                      fontWeight: 500,
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                    }}
                  >
                    {ind.label}
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleIndustrySelect(ind);
                      }}
                      sx={{
                        p: 0,
                        "&:hover": { backgroundColor: "transparent" },
                      }}
                    >
                      <Close sx={{ fontSize: 14, color: "black" }} />
                    </IconButton>
                  </Box>
                ))}
              </Box>
            )}
            {excludedIndustries.length > 0 && (
              <Box
                sx={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 1,
                  alignItems: "center",
                  mt: selectedIndustries.length > 0 ? 1 : 0,
                }}
              >
                <Typography variant="body2" sx={{ color: "text.secondary" }}>
                  Exclude
                </Typography>
                {excludedIndustries.map((ind) => (
                  <Box
                    key={ind.id}
                    sx={{
                      backgroundColor: "#FEE2E2",
                      color: "#EF4444",
                      padding: "4px 12px",
                      borderRadius: "16px",
                      fontSize: "12px",
                      display: "flex",
                      alignItems: "center",
                      gap: 0.5,
                      position: "relative",
                      "&::after": {
                        content: '""',
                        position: "absolute",
                        left: 0,
                        right: 0,
                        top: "50%",
                        borderBottom: "1px solid #EF4444",
                      },
                    }}
                  >
                    {ind.label}
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleExcludeSelect(ind);
                      }}
                      sx={{
                        p: 0,
                        "&:hover": { backgroundColor: "transparent" },
                      }}
                    >
                      <Close sx={{ fontSize: 12 }} />
                    </IconButton>
                  </Box>
                ))}
              </Box>
            )}
          </>
        )}

        {/* Panel Content */}
        {isPanelOpen && (
          <>
            <Box
              sx={{
                mb: 1,
                border: "1px solid #D7D9E6",
                padding: "10px",
                borderRadius: "8px",
                bgcolor: isPanelOpen ? "transparent" : "#D7D9E6",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 1,
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Radio
                    checked={filterType === "include"}
                    onChange={() => setFilterType("include")}
                    size="small"
                    sx={{ p: 0 }}
                  />
                  <Typography sx={{ fontWeight: 700, fontSize: "14px" }}>Include</Typography>
                </Box>
                {selectedIndustries.length > 0 && (
                  <Button
                    onClick={clearAllIndustries}
                    sx={{
                      textTransform: "none",
                      fontSize: "12px",
                      p: 0,
                      minWidth: 0,
                    }}
                  >
                    Clear all ({selectedIndustries.length})
                  </Button>
                )}
              </Box>

              {filterType === "include" && (
                <Box
                  sx={{
                    position: "relative",
                    border: "1px solid #E4E4E5",

                    borderRadius: "8px",
                    mb: 1,
                  }}
                >
                  <Paper
                    variant="outlined"
                    onClick={() => setIsIncludeDropdownOpen(!isIncludeDropdownOpen)}
                    sx={{
                      p: 1,
                      cursor: "pointer",
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 1,
                      minHeight: "40px",
                    }}
                  >
                    {selectedIndustries.map((ind) => (
                      <Box
                        key={ind.id}
                        sx={{
                          background: "#E6F0FF",
                          border: " 1px solid #1565c0",
                          color: "black",
                          padding: "4px 12px",
                          borderRadius: "43px",
                          fontSize: "14px",
                          fontWeight: 500,
                          display: "flex",
                          alignItems: "center",
                          gap: 0.5,
                        }}
                      >
                        {ind.label}
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleIndustrySelect(ind);
                          }}
                          sx={{
                            p: 0,
                            "&:hover": { backgroundColor: "transparent" },
                          }}
                        >
                          <Close sx={{ fontSize: 12 }} />
                        </IconButton>
                      </Box>
                    ))}
                    <InputBase
                      placeholder={selectedIndustries.length === 0 ? "Search industries..." : ""}
                      value={includeSearchQuery}
                      onChange={(e) => setIncludeSearchQuery(e.target.value)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsIncludeDropdownOpen(true);
                      }}
                      sx={{
                        flex: 1,
                        minWidth: "100px",
                        fontSize: "12px",
                      }}
                    />
                    <IconButton size="small" sx={{ position: "absolute", right: 8, top: 8 }}>
                      {isIncludeDropdownOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                    </IconButton>
                  </Paper>

                  {isIncludeDropdownOpen && (
                    <Paper
                      sx={{
                        position: "absolute",
                        width: "100%",
                        mt: 0.5,
                        boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                        zIndex: 10,
                      }}
                    >
                      <Box sx={{ maxHeight: "192px", overflow: "auto" }}>
                        {filteredIncludeOptions.map((option) => (
                          <Box
                            key={option.id}
                            onClick={() => handleIndustrySelect(option)}
                            sx={{
                              p: 1,
                              display: "flex",
                              alignItems: "center",

                              cursor: "pointer",
                              "&:hover": { backgroundColor: "#f5f5f5" },
                            }}
                          >
                            <Checkbox
                              checked={selectedIndustries.some((ind) => ind.id === option.id)}
                              size="medium"
                            />
                            {option.label}
                          </Box>
                        ))}
                      </Box>
                    </Paper>
                  )}
                </Box>
              )}
            </Box>

            <Box>
              <Box
                sx={{
                  mb: 1,
                  border: "1px solid #D7D9E6",
                  padding: "10px",
                  borderRadius: "8px",
                  bgcolor: isPanelOpen ? "transparent" : "gray",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Radio
                    checked={filterType === "exclude"}
                    onChange={() => setFilterType("exclude")}
                    size="small"
                    sx={{ p: 0 }}
                  />
                  <Typography sx={{ fontWeight: 700, fontSize: "14px" }}>Exclude</Typography>
                </Box>

                {filterType === "exclude" && (
                  <Box
                    sx={{
                      position: "relative",
                      border: "1px solid #E4E4E5",
                      borderRadius: "8px",
                      mb: 1,
                      mt: 1,
                    }}
                  >
                    <Paper
                      variant="outlined"
                      onClick={() => setIsExcludeDropdownOpen(!isExcludeDropdownOpen)}
                      sx={{
                        p: 1,
                        cursor: "pointer",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 1,
                        minHeight: "40px",
                      }}
                    >
                      {excludedIndustries.map((ind) => (
                        <Box
                          key={ind.id}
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
                            position: "relative",
                            "&::after": {
                              content: '""',
                              position: "absolute",
                              left: 0,
                              right: 0,
                              top: "50%",
                              borderBottom: "1px solid #EF4444",
                            },
                          }}
                        >
                          {ind.label}
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleExcludeSelect(ind);
                            }}
                            sx={{
                              p: 0,
                              "&:hover": { backgroundColor: "transparent" },
                            }}
                          >
                            <Close sx={{ fontSize: 12 }} />
                          </IconButton>
                        </Box>
                      ))}
                      <InputBase
                        placeholder={excludedIndustries.length === 0 ? "Search industries..." : ""}
                        value={excludeSearchQuery}
                        onChange={(e) => setExcludeSearchQuery(e.target.value)}
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsExcludeDropdownOpen(true);
                        }}
                        sx={{
                          flex: 1,
                          minWidth: "100px",
                          fontSize: "14px",
                          fontWeight: 500,
                        }}
                      />
                      <IconButton size="small" sx={{ position: "absolute", right: 8, top: 8 }}>
                        {isExcludeDropdownOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                      </IconButton>
                    </Paper>

                    {isExcludeDropdownOpen && (
                      <Paper
                        sx={{
                          position: "absolute",
                          width: "100%",
                          mt: 0.5,
                          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                          zIndex: 10,
                        }}
                      >
                        <Box sx={{ maxHeight: "192px", overflow: "auto" }}>
                          {filteredExcludeOptions.map((option) => (
                            <Box
                              key={option.id}
                              onClick={() => handleExcludeSelect(option)}
                              sx={{
                                p: 1,
                                display: "flex",
                                alignItems: "center",

                                cursor: "pointer",
                                "&:hover": { backgroundColor: "#f5f5f5" },
                              }}
                            >
                              <Checkbox
                                checked={excludedIndustries.some((ind) => ind.id === option.id)}
                                size="medium"
                              />
                              {option.label}
                            </Box>
                          ))}
                        </Box>
                      </Paper>
                    )}
                  </Box>
                )}
              </Box>

              {/* <Box
                sx={{ mb: 1, border: "1px solid #D7D9E6", padding: "10px", borderRadius: "8px" }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Radio
                    checked={filterType === "known"}
                    onChange={() => setFilterType("known")}
                    size="small"
                    sx={{ p: 0 }}
                  />
                  <Typography sx={{ fontWeight: 700, fontSize: "14px" }}>Is known</Typography>
                </Box>
              </Box>

              <Box
                sx={{ mb: 1, border: "1px solid #D7D9E6", padding: "10px", borderRadius: "8px" }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Radio
                    checked={filterType === "unknown"}
                    onChange={() => setFilterType("unknown")}
                    size="small"
                    sx={{ p: 0 }}
                  />
                  <Typography sx={{ fontWeight: 700, fontSize: "14px" }}>Is unknown</Typography>
                </Box>
              </Box> */}
            </Box>
          </>
        )}
      </Box>
    </Paper>
  );
};

export default IndustryFilter;
