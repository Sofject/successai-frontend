import React, { useState, useEffect, useRef } from "react";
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
import { locationData, locationStateData, locationCityData } from "src/assets/data.js";

const formatLocationData = () => {
  const countries = locationData[0].children.map((country, index) => ({
    id: `country-${index}`,
    value: country,
    label: country,
    type: "country",
  }));

  const states = locationStateData[0].children.map((state, index) => {
    const [stateName, country] = state.split(", ");
    return {
      id: `state-${index}`,
      value: state,
      label: stateName,
      country: country,
      type: "state",
    };
  });

  // Format cities
  const cities = locationCityData[0].children.map((city, index) => ({
    id: `city-${index}`,
    value: city,
    label: city,
    type: "city",
  }));

  return [...countries, ...states, ...cities];
};

const allLocationOptions = formatLocationData();

const PersonLocationFilter = ({ onFilterChange, clearLocation, setClearLocation }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [isMainDropdownOpen, setIsMainDropdownOpen] = useState(false);
  const [isExcludeDropdownOpen, setIsExcludeDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [excludeSearchQuery, setExcludeSearchQuery] = useState("");
  const [selectedLocations, setSelectedLocations] = useState([]);
  const [excludedLocations, setExcludedLocations] = useState([]);
  const [km, setKm] = useState(0);
  const [isInputBoxOpen, setIsInputBoxOpen] = useState(false);
  const [isInputExcludeBoxOpen, setIsInputExcludeBoxOpen] = useState(false);
  const [selectedCount, setSelectedCount] = useState(1);
  const [excludedCount, setExcludedCount] = useState(1);

  const filteredOptions = allLocationOptions.filter(
    (option) =>
      option.label.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !selectedLocations.find((loc) => loc.id === option.id) &&
      !excludedLocations.find((loc) => loc.id === option.id)
  );

  useEffect(() => {
    if (km > 0) {
      const updatedLocations = selectedLocations.map((location) => {
        if (location.type === "city") {
          return {
            ...location,
            value: `${location.value}::~${km}km`,
          };
        }
        return location;
      });
      setSelectedLocations(updatedLocations);
    }
  }, [km]);

  const filteredExcludeOptions = allLocationOptions.filter(
    (option) =>
      option.label.toLowerCase().includes(excludeSearchQuery.toLowerCase()) &&
      !selectedLocations.find((loc) => loc.id === option.id) &&
      !excludedLocations.find((loc) => loc.id === option.id)
  );

  const formatValue = (loc) => {
    if (loc.type === "city" && km > 0) {
      return `${loc.value}::~${km}km`;
    }
    if (loc.type === "state" && loc.country) {
      return `${loc.label}, ${loc.country}`;
    }
    return loc.value;
  };

  const handleLocationSelect = (location) => {
    if (selectedLocations.find((loc) => loc.id === location.id)) {
      setSelectedLocations(selectedLocations.filter((loc) => loc.id !== location.id));
    } else {
      const newLocation = {
        ...location,
        value: formatValue(location),
      };
      setSelectedLocations([...selectedLocations, newLocation]);
    }
    setSearchQuery("");
  };
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest(".dropdown-container")) {
        setIsMainDropdownOpen(false);
        setIsExcludeDropdownOpen(false);
      }
    };

    document.addEventListener("click", handleClickOutside, { capture: true });

    return () => {
      document.removeEventListener("click", handleClickOutside, { capture: true });
    };
  }, []);

  useEffect(() => {
    onFilterChange(
      "geo",
      selectedLocations.filter((loc) => loc.type === "country").map((loc) => loc.value)
    );
    onFilterChange(
      "oGeo",
      selectedLocations.filter((loc) => loc.type === "state").map((loc) => loc.value)
    );
    onFilterChange("cGeo", selectedLocations.filter((loc) => loc.type === "city").map(formatValue));
  }, [selectedLocations]);

  useEffect(() => {
    if (clearLocation) {
      clearAllLocations();
      setClearLocation(false);
    }
  }, [clearLocation, setClearLocation]);

  const handleExcludeSelect = (location) => {
    if (excludedLocations.find((loc) => loc.id === location.id)) {
      setExcludedLocations(excludedLocations.filter((loc) => loc.id !== location.id));
    } else {
      setExcludedLocations([...excludedLocations, location]);
    }
    setExcludeSearchQuery("");
  };

  const clearSelectedLocations = () => {
    setSelectedLocations([]);
    setSearchQuery("");
    setSelectedCount(1);
  };
  const clearExcludedLocations = () => {
    setExcludedLocations([]);
    setExcludeSearchQuery("");
    setExcludedCount(1);
  };

  const clearAllLocations = () => {
    clearSelectedLocations();
    clearExcludedLocations();
  };

  const selectedLocationShort = filteredOptions.slice(0, 25 * selectedCount);
  const excludedLocationShort = filteredExcludeOptions.slice(0, 25 * excludedCount);

  return (
    <Paper
      sx={{
        width: "100%",
        p: 1,
        boxShadow: "0 1px 3px rgba(0,0,0,0.12)",
        borderRadius: 2,
        mb: "13px",
        border: "1px solid #E4E4E5",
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
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Person Location
          </Typography>
          {(selectedLocations.length > 0 || excludedLocations.length > 0) && (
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
              {selectedLocations.length + excludedLocations.length}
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
          <KeyboardArrowDown
            sx={{
              color: "action.active",
              rotate: isPanelOpen ? "180deg" : "0deg",
              transition: "0.2s linear rotate",
            }}
          />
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
                checked={isInputBoxOpen}
                size="small"
                sx={{ p: 0 }}
                onClick={() => setIsInputBoxOpen(!isInputBoxOpen)}
              />
              <Typography sx={{ fontWeight: 500, fontSize: "14px" }}>Select region</Typography>
            </Box>
            {selectedLocations.length > 0 && (
              <Button
                onClick={clearSelectedLocations}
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
          {isInputBoxOpen && (
            <Box sx={{ mb: 2, position: "relative" }} className="dropdown-container">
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
                      backgroundColor: "#bbdefb",
                      color: "#1565c0",
                      padding: "4px 12px",
                      borderRadius: "16px",
                      fontSize: "12px",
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
                    minWidth: "100px",
                    fontSize: "12px",
                  }}
                  endAdornment={
                    <KeyboardArrowDown
                      onClick={() => setIsMainDropdownOpen(false)}
                      sx={{
                        color: "action.active",
                        rotate: isMainDropdownOpen ? "180deg" : "0deg",
                        transition: "0.2s linear rotate",
                        cursor: "pointer",
                      }}
                    />
                  }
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
                  <Box>
                    <Box sx={{ maxHeight: "192px", overflow: "auto" }}>
                      {selectedLocationShort.map((option) => (
                        <Box
                          key={option.id}
                          onClick={() => handleLocationSelect(option)}
                          sx={{
                            p: 1,
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            cursor: "pointer",
                            "&:hover": { backgroundColor: "#f5f5f5" },
                          }}
                        >
                          <Checkbox
                            checked={selectedLocations.some((loc) => loc.id === option.id)}
                            size="small"
                          />
                          {option.label}
                        </Box>
                      ))}
                      {selectedLocationShort.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>
                          No results found
                        </Typography>
                      )}
                    </Box>

                    {selectedLocationShort.length < filteredOptions.length && (
                      <Button
                        onClick={() => {
                          setSelectedCount(selectedCount + 1);
                        }}
                      >
                        Show more ...
                      </Button>
                    )}
                  </Box>
                </Paper>
              )}
            </Box>
          )}

          {/* Exclude Locations Section */}
          <Box sx={{ mt: 2 }}>
            <Button
              endIcon={isInputExcludeBoxOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
              sx={{
                textTransform: "none",
                fontWeight: 500,
                fontSize: "12px",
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
            <Box className="dropdown-container">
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
                {excludedLocations.length > 0 && (
                  <Button
                    onClick={clearExcludedLocations}
                    sx={{
                      textTransform: "none",
                      fontSize: "12px",
                      p: 0,
                      minWidth: 0,
                    }}
                  >
                    Clear all ({excludedLocations.length})
                  </Button>
                )}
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
                        backgroundColor: "#ffcdd2",
                        color: "#c62828",
                        padding: "4px 12px",
                        borderRadius: "16px",
                        fontSize: "12px",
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
                        <Close sx={{ fontSize: 12 }} />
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
                      flex: "1 1 100%",
                      minWidth: "100px",
                      fontSize: "12px",
                    }}
                    endAdornment={
                      <KeyboardArrowDown
                        sx={{
                          color: "action.active",
                          rotate: isExcludeDropdownOpen ? "180deg" : "0deg",
                          transition: "0.2s linear rotate",
                          cursor: "pointer",
                        }}
                      />
                    }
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
                      {excludedLocationShort.map((option) => (
                        <Box
                          key={option.id}
                          onClick={() => handleExcludeSelect(option)}
                          sx={{
                            p: 1,
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            cursor: "pointer",
                            "&:hover": { backgroundColor: "#f5f5f5" },
                          }}
                        >
                          <Checkbox
                            checked={excludedLocations.some((loc) => loc.id === option.id)}
                            size="small"
                          />
                          {option.label}
                        </Box>
                      ))}
                      {excludedLocationShort.length === 0 && (
                        <Typography variant="body2" color="text.secondary" sx={{ p: 1 }}>
                          No results found
                        </Typography>
                      )}
                    </Box>

                    {excludedLocationShort.length < filteredExcludeOptions.length && (
                      <Button
                        onClick={() => {
                          setExcludedCount(excludedCount + 1);
                        }}
                      >
                        Show more ...
                      </Button>
                    )}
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

export default PersonLocationFilter;
