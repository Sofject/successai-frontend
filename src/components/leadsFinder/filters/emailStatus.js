import React, { useState } from "react";
import {
  Box,
  Typography,
  IconButton,
  Paper,
  Collapse,
  Checkbox,
  FormControlLabel,
  Chip,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { KeyboardArrowDown, KeyboardArrowUp, Close } from "@mui/icons-material";
import Email from "src/assets/leadFinder/LFFilter/email.svg";
import DeliverableEmail from "src/assets/leadFinder/LFFilter/email_deliverable.svg";
import UnknownEmail from "src/assets/leadFinder/LFFilter/email_unknown.svg";
import UndeliverableEmail from "src/assets/leadFinder/LFFilter/email_undevliberable.svg";
import RiskyEmail from "src/assets/leadFinder/LFFilter/email_risky.svg";

const emailStatusGroups = [
  {
    title: "Safe to send",
    options: [
      { id: "deliverable", label: "Deliverable", color: "#10B981", icon: DeliverableEmail },
    ],
  },
  {
    title: "Send with caution",
    options: [
      { id: "risky", label: "Risky", color: "#F59E0B", icon: RiskyEmail },
      { id: "unknown", label: "Unknown", color: "#6B7280", icon: UnknownEmail },
    ],
  },
  {
    title: "Do not send",
    options: [
      { id: "undeliverable", label: "Undeliverable", color: "#EF4444", icon: UndeliverableEmail },
    ],
  },
];

const EmailStatus = ({ handleFilterChange }) => {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState(new Set([]));

  const handleStatusToggle = (statusId) => {
    setSelectedStatuses((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(statusId)) {
        newSet.delete(statusId);
      } else {
        newSet.add(statusId);
      }
      handleFilterChange("emailStatus", Array.from(newSet)); // Send selected statuses as an array

      return newSet;
    });
  };

  const removeSelection = (statusId) => {
    setSelectedStatuses((prev) => {
      const newSet = new Set(prev);
      newSet.delete(statusId);
      handleFilterChange("emailStatus", Array.from(newSet)); // Update parent after removal
      return newSet;
    });
  };

  const getStatusDetails = (statusId) => {
    for (const group of emailStatusGroups) {
      const option = group.options.find((opt) => opt.id === statusId);
      if (option) {
        return { ...option, group: group.title };
      }
    }
    return null;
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
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
          }}
          onClick={() => setIsPanelOpen(!isPanelOpen)}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <img src={Email} />
            <Typography variant="h6" sx={{ fontWeight: 700, fontSize: "15px" }}>
              Email Status
            </Typography>
            <Box
              sx={{
                background: " #3F4FF8",

                display: "flex",
                alignItems: "center",

                color: "white",
                borderRadius: "6px",
                padding: "4px 8px",
                fontSize: "12px",
              }}
            >
              {selectedStatuses.size}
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
          </Box>
          <IconButton size="small">
            {isPanelOpen ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
          </IconButton>
        </Box>

        {!isPanelOpen && selectedStatuses.size > 0 && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1, mt: 1 }}>
            {emailStatusGroups.map((group) => {
              const selectedInGroup = Array.from(selectedStatuses).filter((statusId) =>
                group.options.some((opt) => opt.id === statusId)
              );

              if (selectedInGroup.length === 0) return null;

              return (
                <Box
                  key={group.title}
                  sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}
                >
                  <Typography variant="body2" sx={{ color: "text.secondary" }}>
                    {group.title}
                  </Typography>
                  {selectedInGroup.map((statusId) => {
                    const status = getStatusDetails(statusId);
                    if (!status) return null;
                    return (
                      <Chip
                        key={statusId}
                        label={
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <img src={status.icon} />
                            <span>{status.label}</span>
                          </Box>
                        }
                        onDelete={() => removeSelection(statusId)}
                        deleteIcon={<CloseIcon fontSize="small" />}
                        size="small"
                        sx={{
                          borderRadius: 1,
                          backgroundColor: `${status.color}15`,
                          color: status.color,
                          "& .MuiChip-deleteIcon": {
                            color: status.color,
                          },
                          "& .MuiChip-label": {
                            px: 1,
                          },
                        }}
                      />
                    );
                  })}
                </Box>
              );
            })}
          </Box>
        )}

        <Collapse in={isPanelOpen}>
          <Box sx={{ mt: 1, display: "flex", flexDirection: "column", gap: 2 }}>
            {emailStatusGroups.map((group, index) => (
              <Box key={group.title}>
                <Typography variant="body2" sx={{ color: "text.secondary", mb: 1 }}>
                  {group.title}
                </Typography>
                {group.options.map((option) => (
                  <FormControlLabel
                    key={option.id}
                    control={
                      <Checkbox
                        checked={selectedStatuses.has(option.id)}
                        onChange={() => handleStatusToggle(option.id)}
                        size="small"
                      />
                    }
                    label={
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <img src={option.icon} />
                        <Chip
                          label={option.label}
                          size="small"
                          sx={{
                            borderRadius: 1,
                            border: "1px solid #00AA3866",
                            borderRadius: "44px",
                            fontWeight: 600,
                            fontSize: "13px",

                            backgroundColor: `${option.color}17`,
                            color: option.color,
                          }}
                        />
                      </Box>
                    }
                    sx={{
                      display: "flex",
                      mx: 0,
                      mb: 0.5,
                    }}
                  />
                ))}
                {index < emailStatusGroups.length - 1 && (
                  <Divider sx={{ mt: 1, color: "#D3D3D3" }} />
                )}
              </Box>
            ))}
          </Box>
        </Collapse>
      </Box>
    </Paper>
  );
};

export default EmailStatus;
