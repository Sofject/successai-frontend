import React, { useEffect, useState } from "react";
import {
  Box,
  Chip,
  Button,
  Typography,
  Paper,
  Checkbox,
  IconButton,
  InputBase,
  Collapse,
  Tooltip,
} from "@mui/material";
import {
  KeyboardArrowDown,
  KeyboardArrowUp,
  Close as CloseIcon,
  Search as SearchIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
  Close,
} from "@mui/icons-material";

const keywordTypes = [
  {
    id: "company_name",
    label: "Company name",
  },
  {
    id: "social_tags",
    label: "Social media tags",
    tooltip: "Search within social media tags",
  },
  {
    id: "social_desc",
    label: "Social media description",
    tooltip: "Search within social media descriptions",
  },
  {
    id: "seo_desc",
    label: "SEO description",
    tooltip: "Search within SEO descriptions",
  },
];

const KeywordFilter = ({ type, handleFilterChange, clear, setClear, value }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [selectedKeywords, setSelectedKeywords] = useState(() => {
    if (value.skills) return value.skills
    return []
  });
  const [searchValue, setSearchValue] = useState("");
  const [selectedTypes, setSelectedTypes] = useState(["company_name"]);
  const [isTypeExpanded, setIsTypeExpanded] = useState(true);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isCheckboxChecked, setIsCheckboxChecked] = useState(() => {
    if (value.skills && value.skills.length) return true
    return false
  });
  const [isCheckboxCheckedIncludeAll, setIsCheckboxCheckedIncludeAll] = useState(false);
  const [isCheckboxCheckedExculed, setIsCheckboxCheckedExculed] = useState(false);

  useEffect(() => {
    if (!value.skills) return
    setSelectedKeywords(value.skills)
  }, [value])

  const handleKeywordAdd = (keyword) => {
    if (keyword && !selectedKeywords.includes(keyword)) {
      const newKeywords = [...selectedKeywords, keyword];
      setSelectedKeywords(newKeywords);
      handleFilterChange("skills", newKeywords); // Send selected keywords to filter
    }
  };

  const handleKeywordRemove = (keyword) => {
    const newKeywords = selectedKeywords.filter((k) => k !== keyword);
    setSelectedKeywords(newKeywords);
    handleFilterChange("skills", newKeywords); // Update filter with remaining keywords
  };

  const handleTypeToggle = (typeId) => {
    if (selectedTypes.includes(typeId)) {
      setSelectedTypes(selectedTypes.filter((t) => t !== typeId));
    } else {
      setSelectedTypes([...selectedTypes, typeId]);
    }
  };

  const clearKeywords = () => {
    setSelectedKeywords([]);
    handleFilterChange("skills", []);
  };

  const clearTypes = () => {
    setSelectedTypes([]);
  };

  useEffect(() => {
    if (clear) {
      setSelectedKeywords([]);
      clearTypes();
      setClear(false);
    }
  }, [clear, setClear]);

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
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
          }}
          onClick={() => setIsPanelOpen(!isPanelOpen)}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <SearchIcon sx={{ fontSize: 22, color: "#3F4FF8" }} />
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "15px" }}>
              {type === "person" ? "People Keywords" : "Company Keywords"}
            </Typography>
            {selectedKeywords.length > 0 && (
              <Box
                onClick={clearKeywords}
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
                {selectedKeywords.length}{" "}
                <IconButton
                  size="small"
                  onClick={clearKeywords}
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
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              setIsPanelOpen(!isPanelOpen);
            }}
          >
            {isPanelOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
          </IconButton>
        </Box>

        <Collapse in={isPanelOpen}>
          <Box sx={{ mt: 2 }}>
            {/* Include Keywords Section */}
            <Box
              sx={{
                mb: 1,
                border: "1px solid #D7D9E6",
                padding: "10px",
                borderRadius: "8px",
                mx: "10px",
                bgcolor: isCheckboxChecked ? "transparent" : "#F2F4F6",
              }}
            >
              <Box sx={{}}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center" }}>
                    <Checkbox
                      size="small"
                      checked={isCheckboxChecked}
                      onChange={() => setIsCheckboxChecked(!isCheckboxChecked)}
                    />
                    <Typography sx={{ fontWeight: 500 }}>Include Keywords</Typography>
                  </Box>
                  {selectedKeywords.length > 0 && (
                    <Button
                      size="small"
                      onClick={clearKeywords}
                      sx={{
                        color: "primary.main",
                        textTransform: "none",
                        minWidth: "auto",
                        fontSize: "12px",
                        p: 0,
                      }}
                    >
                      Clear all ({selectedKeywords.length})
                    </Button>
                  )}
                </Box>

                {isCheckboxChecked && (
                  <Box className="dropdown-container" sx={{ position: "relative" }}>
                    <Paper
                      variant="outlined"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      sx={{
                        p: 1,
                        border: " 1px solid #E4E4E5",
                        borderRadius: "8px",
                        cursor: "pointer",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 1,
                        minHeight: "40px",
                      }}
                    >
                      {selectedKeywords.map((keyword) => (
                        <Chip
                          key={keyword}
                          label={keyword}
                          onDelete={() => handleKeywordRemove(keyword)}
                          size="small"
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
                        placeholder={selectedKeywords.length === 0 ? "Type keywords..." : ""}
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && searchValue) {
                            handleKeywordAdd(searchValue);
                          }
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsDropdownOpen(true);
                        }}
                        sx={{
                          flex: 1,
                          minWidth: "100px",
                          fontSize: "12px",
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
                  </Box>
                )}
              </Box>

              {/* Type of Keywords Section */}
              {isCheckboxChecked && (
                <Box sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      mb: 1,
                      mt: "13px",
                    }}
                  >
                    <Typography
                      sx={{
                        color: "primary.main",
                        fontWeight: 500,
                        cursor: "pointer",
                      }}
                      onClick={() => setIsTypeExpanded(!isTypeExpanded)}
                    >
                      Type of Keywords
                    </Typography>
                    {selectedTypes.length > 0 && (
                      <Button
                        size="small"
                        onClick={clearTypes}
                        sx={{
                          color: "primary.main",
                          textTransform: "none",
                          minWidth: "auto",
                          fontSize: "12px",
                          p: 0,
                        }}
                      >
                        Clear ({selectedTypes.length})
                      </Button>
                    )}
                  </Box>

                  <Collapse in={isTypeExpanded}>
                    <Typography sx={{ mb: 2, color: "#101010", fontWeight: 500 }}>
                      What kind of keywords would you like to search for?
                    </Typography>

                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                      {keywordTypes.map((type) => (
                        <Box
                          key={type.id}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                          }}
                        >
                          <Checkbox
                            checked={selectedTypes.includes(type.id)}
                            onChange={() => handleTypeToggle(type.id)}
                            size="small"
                          />
                          <Typography>{type.label}</Typography>
                          {type.tooltip && (
                            <Tooltip title={type.tooltip}>
                              <InfoIcon
                                sx={{
                                  fontSize: 16,
                                  ml: 1,
                                  color: "text.secondary",
                                }}
                              />
                            </Tooltip>
                          )}
                        </Box>
                      ))}
                    </Box>
                  </Collapse>
                </Box>
              )}
            </Box>

            {/* Include ALL Section */}
            <Box sx={{ mb: 1 }}>
              <Box
                sx={{
                  mb: 1,
                  border: "1px solid #D7D9E6",
                  padding: "10px",
                  borderRadius: "8px",
                  mx: "10px",
                  bgcolor: isCheckboxCheckedExculed ? "transparent" : "#F2F4F6",
                }}
              >
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    <Checkbox
                      checked={isCheckboxCheckedIncludeAll}
                      onChange={() => setIsCheckboxCheckedIncludeAll(!isCheckboxCheckedIncludeAll)}
                      size="small"
                    />
                    <Typography sx={{ fontWeight: 500 }}>Include ALL</Typography>
                  </Box>

                  {isCheckboxCheckedIncludeAll && (
                    <Box className="dropdown-container" sx={{ position: "relative" }}>
                      <Paper
                        variant="outlined"
                        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                        sx={{
                          p: 1,
                          border: " 1px solid #E4E4E5",
                          borderRadius: "8px",
                          cursor: "pointer",
                          display: "flex",
                          flexWrap: "wrap",
                          gap: 1,
                          minHeight: "40px",
                        }}
                      >
                        {selectedKeywords.map((keyword) => (
                          <Chip
                            key={keyword}
                            label={keyword}
                            onDelete={() => handleKeywordRemove(keyword)}
                            size="small"
                            sx={{
                              borderRadius: 1,
                              background: "#E6F0FF",
                              fontWeight: 500,
                              fontSize: "14px",
                              borderRadius: "43px",
                              border: "1px solid #3F4FF836",

                              color: "black",
                              "& .MuiChip-deleteIcon": {
                                color: "black",
                              },
                            }}
                          />
                        ))}
                        <InputBase
                          placeholder={
                            selectedKeywords.length === 0 ? "Include ALL keywords..." : ""
                          }
                          value={searchValue}
                          onChange={(e) => setSearchValue(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" && searchValue) {
                              handleKeywordAdd(searchValue);
                            }
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsDropdownOpen(true);
                          }}
                          sx={{
                            flex: 1,
                            minWidth: "100px",
                            fontSize: "12px",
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
                    </Box>
                  )}
                </Box>
                {isCheckboxCheckedIncludeAll && (
                  <Box sx={{ mb: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 1,
                        mt: "13px",
                      }}
                    >
                      <Typography
                        sx={{
                          color: "primary.main",
                          fontWeight: 500,
                          cursor: "pointer",
                        }}
                        onClick={() => setIsTypeExpanded(!isTypeExpanded)}
                      >
                        Type of Keywords
                      </Typography>
                      {selectedTypes.length > 0 && (
                        <Button
                          size="small"
                          onClick={clearTypes}
                          sx={{
                            color: "primary.main",
                            textTransform: "none",
                            minWidth: "auto",
                            fontSize: "12px",
                            p: 0,
                          }}
                        >
                          Clear ({selectedTypes.length})
                        </Button>
                      )}
                    </Box>

                    <Collapse in={isTypeExpanded}>
                      <Typography sx={{ mb: 2, color: "#101010", fontWeight: 500 }}>
                        What kind of keywords would you like to search for?
                      </Typography>

                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {keywordTypes.map((type) => (
                          <Box
                            key={type.id}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <Checkbox
                              checked={selectedTypes.includes(type.id)}
                              onChange={() => handleTypeToggle(type.id)}
                              size="small"
                            />
                            <Typography>{type.label}</Typography>
                            {type.tooltip && (
                              <Tooltip title={type.tooltip}>
                                <InfoIcon
                                  sx={{
                                    fontSize: 16,
                                    ml: 1,
                                    color: "text.secondary",
                                  }}
                                />
                              </Tooltip>
                            )}
                          </Box>
                        ))}
                      </Box>
                    </Collapse>
                  </Box>
                )}
              </Box>
            </Box>

            {/* Exclude Keywords Section - Similar to Include */}
            <Box sx={{ mb: 2 }}>
              <Box
                sx={{
                  mb: 1,
                  border: "1px solid #D7D9E6",
                  padding: "10px",
                  borderRadius: "8px",
                  mx: "10px",
                  bgcolor: isCheckboxCheckedIncludeAll ? "transparent" : "#F2F4F6",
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
                  <Box sx={{ display: "flex", alignItems: "center" }}>
                    <Checkbox
                      size="small"
                      checked={isCheckboxCheckedExculed}
                      onChange={() => setIsCheckboxCheckedExculed(!isCheckboxCheckedExculed)}
                    />

                    <Typography sx={{ fontWeight: 500 }}>Exclude Keywords</Typography>
                  </Box>
                  {selectedTypes.length > 0 && (
                    <Button
                      size="small"
                      onClick={clearTypes}
                      sx={{
                        color: "primary.main",
                        textTransform: "none",
                        minWidth: "auto",
                        fontSize: "12px",
                        p: 0,
                      }}
                    >
                      Clear ({selectedTypes.length})
                    </Button>
                  )}
                </Box>
                {isCheckboxCheckedExculed && (
                  <Box className="dropdown-container" sx={{ position: "relative" }}>
                    <Paper
                      variant="outlined"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                      sx={{
                        p: 1,
                        cursor: "pointer",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 1,
                        minHeight: "40px",
                      }}
                    >
                      <InputBase
                        placeholder="Type keywords to exclude..."
                        sx={{
                          flex: 1,
                          minWidth: "100px",
                          fontSize: "12px",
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
                  </Box>
                )}
                {isCheckboxCheckedExculed && (
                  <Box sx={{ mb: 2 }}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 1,
                        mt: "13px",
                      }}
                    >
                      <Typography
                        sx={{
                          color: "primary.main",
                          fontWeight: 500,
                          cursor: "pointer",
                        }}
                        onClick={() => setIsTypeExpanded(!isTypeExpanded)}
                      >
                        Type of Keywords
                      </Typography>
                      {selectedTypes.length > 0 && (
                        <Button
                          size="small"
                          onClick={clearTypes}
                          sx={{
                            color: "primary.main",
                            textTransform: "none",
                            minWidth: "auto",
                            fontSize: "12px",
                            p: 0,
                          }}
                        >
                          Clear ({selectedTypes.length})
                        </Button>
                      )}
                    </Box>

                    <Collapse in={isTypeExpanded}>
                      <Typography sx={{ mb: 2, color: "#101010", fontWeight: 500 }}>
                        What kind of keywords would you like to search for?
                      </Typography>

                      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                        {keywordTypes.map((type) => (
                          <Box
                            key={type.id}
                            sx={{
                              display: "flex",
                              alignItems: "center",
                            }}
                          >
                            <Checkbox
                              checked={selectedTypes.includes(type.id)}
                              onChange={() => handleTypeToggle(type.id)}
                              size="small"
                            />
                            <Typography>{type.label}</Typography>
                            {type.tooltip && (
                              <Tooltip title={type.tooltip}>
                                <InfoIcon
                                  sx={{
                                    fontSize: 16,
                                    ml: 1,
                                    color: "text.secondary",
                                  }}
                                />
                              </Tooltip>
                            )}
                          </Box>
                        ))}
                      </Box>
                    </Collapse>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        </Collapse>

        {/* Selected Keywords Display when closed */}
        <Collapse in={!isPanelOpen && selectedKeywords.length > 0}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 1 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                Include Keywords
              </Typography>
              {selectedKeywords.map((keyword) => (
                <Chip
                  key={keyword}
                  label={keyword}
                  onDelete={() => handleKeywordRemove(keyword)}
                  deleteIcon={<CloseIcon fontSize="small" />}
                  size="small"
                  sx={{
                    borderRadius: 1,
                    background: "#E6F0FF",
                    fontWeight: 500,
                    fontSize: "14px",
                    borderRadius: "43px",
                    border: "1px solid #3F4FF836",

                    color: "black",
                    "& .MuiChip-deleteIcon": {
                      color: "black",
                    },
                  }}
                />
              ))}
            </Box>
          </Box>
        </Collapse>
      </Box>
    </Paper>
  );
};

export default KeywordFilter;
