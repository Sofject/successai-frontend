import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  IconButton,
  Paper,
  Collapse,
  Checkbox,
  Chip,
  InputBase,
  Button,
} from "@mui/material";
import { KeyboardArrowDown, KeyboardArrowUp, Close as CloseIcon, Close } from "@mui/icons-material";
import TechnologiesIcon from "src/assets/leadFinder/LFFilter/technologies.svg";
import { filterIndustryList } from "src/assets/data.js";

const Technologies = ({ handleFilterChange, clear, setClear, value }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [selectedTechnology, setSelectedTechnology] = useState(() => {
    if (!value.major) return [];
    return value.major;
  });
  const [isTechnologiesDropdownOpen, setTechnologiesDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const technologies = filterIndustryList.find((item) => item.name === "techstack").menuItems;
  console.log(selectedTechnology);
  
  const toggleTechnologies = (technology) => {
    const newTechnologies = selectedTechnology.includes(technology)
      ? selectedTechnology.filter((tech) => tech !== technology)
      : [...selectedTechnology, technology];

    setSelectedTechnology(newTechnologies);
    handleFilterChange("major", newTechnologies);
  };

  useEffect(() => {
    if (!value.major) return;
    setSelectedTechnology(value.major);
  }, [value])

  useEffect(() => {
    if (clear) {
      clearTechnologies();
      setClear(false);
    }
  }, [clear, setClear]);

  const clearTechnologies = (e) => {
    e?.stopPropagation();
    setSelectedTechnology([]);
    handleFilterChange("major", []);
  };

  const getFilteredTech = (query) => {
    const results = [];
    Object.entries(technologies).forEach(([_, tech]) => {
      if (tech.toLowerCase().includes(query.toLowerCase())) {
        results.push({
          title: tech,
          isSelected: selectedTechnology.includes(tech),
        });
      }
    });
    return results;
  };

  const filteredTechs = getFilteredTech(searchQuery);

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
            <img src={TechnologiesIcon} sx={{ fontSize: 22, color: "#3F4FF8" }} />

            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "15px" }}>
              Technologies
            </Typography>
            {selectedTechnology.length > 0 && (
              <Box
                onClick={(e) => {
                  e.stopPropagation();
                  clearTechnologies(e);
                }}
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
                {selectedTechnology.length}{" "}
                <IconButton
                  size="small"
                  onClick={clearTechnologies}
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

        {!isPanelOpen && selectedTechnology.length > 0 && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 1 }}>
            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}>
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                Type of technologies
              </Typography>
              {selectedTechnology.map((tech, i) => (
                <Chip
                  key={`${tech}-${i}`}
                  label={tech}
                  onDelete={() => {
                    toggleTechnologies(tech);
                  }}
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
        )}

        <Collapse in={isPanelOpen}>
          <Box sx={{ mb: 2 }}>
            {/* Technologies Section */}
            <Box sx={{ mb: 2, mx: "10px" }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1,
                  mb: 1,
                  mt: "13px",
                }}
              >
                <Typography sx={{ fontWeight: 500, fontSize: "14px" }}>
                  Type of technologies
                </Typography>
                {selectedTechnology.length > 0 && (
                  <Button
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearTechnologies();
                    }}
                    sx={{
                      color: "primary.main",
                      textTransform: "none",
                      minWidth: "auto",
                      fontSize: "12px",
                      p: 0,
                    }}
                  >
                    Clear all ({selectedTechnology.length})
                  </Button>
                )}
              </Box>

              {/* Technologies Search */}
              <Box className="dropdown-container" sx={{ position: "relative" }}>
                <Paper
                  variant="outlined"
                  onClick={() => setTechnologiesDropdownOpen(!isTechnologiesDropdownOpen)}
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
                  {selectedTechnology.map((tech, i) => (
                    <Chip
                      key={`${tech}-${i}`}
                      label={tech}
                      size="small"
                      onDelete={(e) => {
                        e.stopPropagation();
                        toggleTechnologies(tech);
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
                      Object.values(selectedTechnology).filter(Boolean).length === 0
                        ? "Search for technologies"
                        : ""
                    }
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setTechnologiesDropdownOpen(true);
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
                {isTechnologiesDropdownOpen && (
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
                    {filteredTechs.map((tech, i) => (
                      <Box
                        key={`${tech.title}-${i}`}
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
                        onClick={() => toggleTechnologies(tech.title)}
                      >
                        <Box sx={{ display: "flex", alignItems: "center" }}>
                          <Checkbox checked={tech.isSelected || false} size="medium" />
                          <Typography>{tech.title}</Typography>
                        </Box>
                      </Box>
                    ))}
                    {filteredTechs.length === 0 && (
                      <Box sx={{ p: 2, textAlign: "center", color: "text.secondary" }}>
                        No results found
                      </Box>
                    )}
                  </Paper>
                )}
              </Box>
            </Box>
          </Box>
        </Collapse>
      </Box>
    </Paper>
  );
};

export default Technologies;
