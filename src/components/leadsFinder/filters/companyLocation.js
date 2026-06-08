import React, { useState } from "react";
import {
  Paper,
  IconButton,
  Typography,
  Radio,
  Button,
  Checkbox,
  InputBase,
  Box,
} from "@mui/material";
import { KeyboardArrowDown, KeyboardArrowUp, Close, LocationOn } from "@mui/icons-material";

const locationOptions = [
  { id: 1, value: "United States", label: "United States" },
  { id: 2, value: "United Kingdom", label: "United Kingdom" },
  { id: 3, value: "France", label: "France" },
  { id: 4, value: "Germany", label: "Germany" },
  { id: 5, value: "Canada", label: "Canada" },
  { id: 6, value: "Australia", label: "Australia" },
  { id: 7, value: "India", label: "India" },
  { id: 8, value: "China", label: "China" },
  { id: 9, value: "Japan", label: "Japan" },
  { id: 10, value: "Brazil", label: "Brazil" },
  { id: 11, value: "Russia", label: "Russia" },
  { id: 12, value: "Italy", label: "Italy" },
  { id: 13, value: "Spain", label: "Spain" },
  { id: 14, value: "Mexico", label: "Mexico" },
  { id: 15, value: "South Korea", label: "South Korea" },
  { id: 16, value: "Netherlands", label: "Netherlands" },
  { id: 17, value: "Turkey", label: "Turkey" },
  { id: 18, value: "Saudi Arabia", label: "Saudi Arabia" },
  { id: 19, value: "Switzerland", label: "Switzerland" },
  { id: 20, value: "Argentina", label: "Argentina" },
  { id: 21, value: "Sweden", label: "Sweden" },
  { id: 22, value: "Belgium", label: "Belgium" },
  { id: 23, value: "Norway", label: "Norway" },
  { id: 24, value: "Austria", label: "Austria" },
  { id: 25, value: "Denmark", label: "Denmark" },
  { id: 26, value: "Finland", label: "Finland" },
  { id: 27, value: "Ireland", label: "Ireland" },
  { id: 28, value: "Poland", label: "Poland" },
  { id: 29, value: "Portugal", label: "Portugal" },
  { id: 30, value: "Greece", label: "Greece" },
  { id: 31, value: "New Zealand", label: "New Zealand" },
  { id: 32, value: "South Africa", label: "South Africa" },
  { id: 33, value: "Israel", label: "Israel" },
  { id: 34, value: "Singapore", label: "Singapore" },
  { id: 35, value: "Malaysia", label: "Malaysia" },
  { id: 36, value: "Thailand", label: "Thailand" },
  { id: 37, value: "Indonesia", label: "Indonesia" },
  { id: 38, value: "Philippines", label: "Philippines" },
  { id: 39, value: "Vietnam", label: "Vietnam" },
  { id: 40, value: "Pakistan", label: "Pakistan" },
  { id: 41, value: "Bangladesh", label: "Bangladesh" },
  { id: 42, value: "Egypt", label: "Egypt" },
  { id: 43, value: "Nigeria", label: "Nigeria" },
  { id: 44, value: "Kenya", label: "Kenya" },
  { id: 45, value: "Colombia", label: "Colombia" },
  { id: 46, value: "Chile", label: "Chile" },
  { id: 47, value: "Peru", label: "Peru" },
  { id: 48, value: "Venezuela", label: "Venezuela" },
  { id: 49, value: "Cuba", label: "Cuba" },
  { id: 50, value: "Ukraine", label: "Ukraine" },
];

const CompanyLocationFilter = ({ onFilterChange }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isMainDropdownOpen, setIsMainDropdownOpen] = useState(false);
  const [isExcludeDropdownOpen, setIsExcludeDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [excludeSearchQuery, setExcludeSearchQuery] = useState("");
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [excludedLocations, setExcludedLocations] = useState([]);
  const [isInputBoxOpen, setIsInputBoxOpen] = useState(false);
  const [isInputExcludeBoxOpen, setIsInputExcludeBoxOpen] = useState(false);
  const filteredOptions = locationOptions.filter(
    (option) =>
      option.label.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !selectedLocations.find((loc) => loc.id === option.id) &&
      !excludedLocations.find((loc) => loc.id === option.id)
  );

  const filteredExcludeOptions = locationOptions.filter(
    (option) =>
      option.label.toLowerCase().includes(excludeSearchQuery.toLowerCase()) &&
      !selectedLocations.find((loc) => loc.id === option.id) &&
      !excludedLocations.find((loc) => loc.id === option.id)
  );

  const handleLocationSelect = (location) => {
    setSelectedLocations((prevLocations) => {
      const newLocations = prevLocations.find((loc) => loc.id === location.id)
        ? prevLocations.filter((loc) => loc.id !== location.id)
        : [...prevLocations, location];

      if (onFilterChange) {
        onFilterChange(
          "geo",
          newLocations.map((loc) => loc.value)
        );
      }

      return newLocations;
    });
  };

  const handleExcludeSelect = (location) => {
    if (excludedLocations.find((loc) => loc.id === location.id)) {
      setExcludedLocations(excludedLocations.filter((loc) => loc.id !== location.id));
    } else {
      setExcludedLocations([...excludedLocations, location]);
    }
    setExcludeSearchQuery("");

    if (onFilterChange) {
      onFilterChange(
        "geo",
        excludedLocations.map((loc) => loc.value)
      );
    }
  };

  const clearAllLocations = () => {
    setSelectedLocations([]);
    setSearchQuery("");
    if (onFilterChange) {
      onFilterChange("geo", []);
    }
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
          cursor: "pointer",

          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
        onClick={() => setIsPanelOpen(!isPanelOpen)}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <LocationOn color="primary" sx={{ fontSize: 20 }} />
          <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "15px" }}>
            Company Location
          </Typography>
          {selectedLocations.length > 0 && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                backgroundColor: "#1976d2",
                color: "white",
                borderRadius: "6px",
                padding: "4px 8px",
                fontSize: "12px",
              }}
            >
              {selectedLocations.length}
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  clearAllLocations();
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

      {isPanelOpen && (
        <Box sx={{ border: " 1px solid #D7D9E6", p: 2, borderRadius: 2, mx: "10px", my: 2 }}>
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
                checked
                size="small"
                sx={{ p: 0 }}
              />
              <Typography sx={{ fontWeight: 700, fontSize: "14px" }}>Select region</Typography>
            </Box>
            {selectedLocations.length > 0 && (
              <Button
                onClick={clearAllLocations}
                sx={{
                  textTransform: "none",
                  fontSize: "12px",
                  p: 0,
                  minWidth: 0,
                }}
              >
                Clear all ({selectedLocations.length})
              </Button>
            )}
          </Box>

          {/* Location Search & Select */}
          {/* {isInputBoxOpen && ( */}
          <Box sx={{ mb: 2, position: "relative" }}>
            <Paper
              variant="outlined"
              onClick={() => setIsMainDropdownOpen(!isMainDropdownOpen)}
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
              {selectedLocations.map((loc) => (
                <Box
                  key={loc.id}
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
                  {loc.label}
                  <IconButton
                    size="small"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleLocationSelect(loc);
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
                placeholder={selectedLocations.length === 0 ? "State, Country, City, ZIP..." : ""}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsMainDropdownOpen(true);
                }}
                sx={{
                  flex: 1,
                  fontWeight: 500,
                  minWidth: "100px",
                  fontSize: "14px",
                }}
              />
            </Paper>

            {isMainDropdownOpen && (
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
                  {filteredOptions.map((option) => (
                    <Box
                      key={option.id}
                      onClick={() => handleLocationSelect(option)}
                      sx={{
                        p: 1,
                        display: "flex",
                        alignItems: "center",

                        cursor: "pointer",
                        "&:hover": { backgroundColor: "#f5f5f5" },
                      }}
                    >
                      <Checkbox
                        checked={selectedLocations.some((loc) => loc.id === option.id)}
                        size="medium"
                      />
                      {option.label}
                    </Box>
                  ))}
                  {filteredOptions.length === 0 && (
                    <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>
                      No results found
                    </Typography>
                  )}
                </Box>
              </Paper>
            )}
          </Box>
          {/* )} */}

          {/* Exclude Locations Section */}
          <Box sx={{ mt: 2 }}>
            <Button
              endIcon={isExcludeDropdownOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: "13px",
                p: 0,
                minWidth: 0,
                mb: 1,
              }}
              onClick={() => {
                setIsInputExcludeBoxOpen(!isInputExcludeBoxOpen);
              }}
            >
              Exclude locations
            </Button>
          </Box>
          {isInputExcludeBoxOpen && (
            <Box>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 1,
                }}
              >
                <Box sx={{ gap: 1 }}>
                  <Typography sx={{ fontWeight: 500, fontSize: "14px" }}>
                    Locations to exclude
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ mb: 2, position: "relative" }}>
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
                  {excludedLocations.map((loc) => (
                    <Box
                      key={loc.id}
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
                    >
                      {loc.label}
                      <IconButton
                        size="small"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleExcludeSelect(loc);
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
                  <InputBase
                    placeholder={
                      excludedLocations.length === 0 ? "State, Country, City, ZIP..." : ""
                    }
                    value={excludeSearchQuery}
                    onChange={(e) => setExcludeSearchQuery(e.target.value)}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsExcludeDropdownOpen(true);
                    }}
                    sx={{
                      flex: 1,
                      fontWeight: 500,
                      minWidth: "100px",
                      fontSize: "14px",
                    }}
                  />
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
                            checked={excludedLocations.some((loc) => loc.id === option.id)}
                            size="medium"
                          />
                          {option.label}
                        </Box>
                      ))}
                      {filteredExcludeOptions.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>
                          No results found
                        </Typography>
                      )}
                    </Box>
                  </Paper>
                )}
              </Box>
            </Box>
          )}
        </Box>
      )}
    </Paper>
  );
};

export default CompanyLocationFilter;
