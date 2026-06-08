import React, { useState, useEffect } from 'react';
import { Box, Typography, Slider, Button, ToggleButtonGroup, ToggleButton } from '@mui/material';
import { useBuyAddOnsMutation } from 'src/services/billing-service';
import { useSelector } from 'react-redux';
import toast from "react-hot-toast";

function ScrollableBox({ title, credits, costPerCredit, priceIdMonthly, priceIdAnnual }) {
  const [subscriptionType, setSubscriptionType] = useState('monthly');
  const [accountCount, setAccountCount] = useState(0);
  const [buyAddOns] = useBuyAddOnsMutation();
  const workspace = useSelector((state) => state.workspace);
  const [workspaceId, setWorkspaceId] = useState(null);

  const priceId = subscriptionType === 'monthly' ? priceIdMonthly : priceIdAnnual;

  const calculateMaxValue = () => {
    const normalizedTitle = title.toLowerCase().replace(/\s+/g, '');

    switch (normalizedTitle) {
      case "emailverificationcredits":
      case "activecontacts":
        return 5000000;
      case "emailaccounts/mailboxes":
        return 20000;
      case "linkedinaccount":
        return 500;
      case "aiwritercredits":
        return 1000000;
      case "workspaces":
        return 500;
      case "teammembers":
        return 100;
      default:
        return 100;
    }
  };

  const maxValue = calculateMaxValue();

  useEffect(() => {
    setWorkspaceId(workspace?._id);
  }, [workspace]);

  const handleSubscriptionChange = (event, newSubscriptionType) => {
    if (newSubscriptionType) setSubscriptionType(newSubscriptionType);
  };

  const handleSliderChange = (event, newValue) => {
    setAccountCount(newValue);
  };

  const handleBuyAddonClick = async () => {
    if (accountCount === 0) {
      toast.error("Please select a quantity greater than zero.");
      return;
    }

    if (!priceId) {
      toast.error("This add-on is not available for purchase.");
      return;
    }
  
    const price = (accountCount * costPerCredit).toFixed(2);
  
    try {
      const session = await buyAddOns({
        priceId,
        workspaceId,
        quantity: accountCount,
      }).unwrap();
  
      if (session?.url) {
        window.location.href = session.url;
      } else if (session?.errorMsg) {
        toast.error(session.errorMsg, { duration: 5000 });
      } else {
        toast.success("Purchase successful", { duration: 2000 });
      }
    } catch (error) {
      console.log("Error processing payment:", error);
      toast.error("Failed to process payment.");
    }
  };

  const formatNumber = (num) => {
    return num.toLocaleString('en-US');
  };

  const totalCost = (accountCount * costPerCredit).toFixed(2);

  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: '100%',
        margin: '0 auto',
        marginBottom: '20px',
        border: '1px solid #e0e0e0',
        borderRadius: '8px',
        p: 3,
        boxShadow: '0 1px 3px rgba(0,0,0,0.12), 0 1px 2px rgba(0,0,0,0.24)',
        '& .MuiSlider-thumb': {
          width: 16,
          height: 16,
          backgroundColor: '#1976d2',
        },
        '& .MuiSlider-track': {
          height: 4,
          backgroundColor: '#1976d2',
        },
        '& .MuiSlider-rail': {
          height: 4,
          backgroundColor: '#e0e0e0',
        },
      }}
    >
      <Typography variant="h6" gutterBottom sx={{ borderBottom: '1px solid #e0e0e0', pb: 1, mb: 2 }}>
        {title}
      </Typography>
      <Slider
        value={accountCount}
        onChange={handleSliderChange}
        aria-labelledby={`${credits}-slider`}
        valueLabelDisplay="auto"
        step={1}
        min={0}
        max={maxValue}
        sx={{ 
          mb: 2, 
          mx: 1,
          '& .MuiSlider-markLabel': {
            display: 'none'
          }
        }}
      />
      <Box sx={{ px: 2 }}>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2, fontWeight: 'bold' }}>
          Your {credits}: {formatNumber(accountCount)}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 2, fontWeight: 'bold' }}>
          Total Cost/Month: ${formatNumber(parseFloat(totalCost))}
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box sx={{ 
          display: 'flex', 
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: 2 
        }}>
          <Box sx={{ 
            display: 'flex', 
            flexDirection: { xs: 'column', sm: 'row' },
            gap: 2,
            flex: 1 
          }}>
            <Button
              variant="contained"
              color="primary"
              onClick={handleBuyAddonClick}
              disabled={!priceId || costPerCredit === 0 || accountCount === 0}
              sx={{ 
                whiteSpace: 'nowrap',
                minWidth: { xs: '100%', sm: 'auto' }
              }}
            >
              Buy Add-on
            </Button>
            <ToggleButtonGroup
              value={subscriptionType}
              exclusive
              onChange={handleSubscriptionChange}
              aria-label="subscription type"
              size="small"
              sx={{
                width: { xs: '100%', sm: 'auto' }
              }}
            >
              <ToggleButton value="monthly" aria-label="monthly" sx={{ flex: { xs: 1, sm: 'none' }, textTransform: 'none' }}>
                Monthly
              </ToggleButton>
              <ToggleButton value="annual" aria-label="annual" sx={{ flex: { xs: 1, sm: 'none' }, textTransform: 'none' }}>
                Annual
              </ToggleButton>
            </ToggleButtonGroup>
          </Box>
          <Typography 
            variant="body1" 
            color="text.secondary"
            sx={{ 
              textAlign: { xs: 'center', sm: 'right' },
              minWidth: 'fit-content',
              fontWeight: 'bold'
            }}
          >
            {costPerCredit === 0 ? "Contact sales for pricing." : `Price per credit: $${costPerCredit}`}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

export default function MultipleScrollableBoxes({ items }) {
  return (
    <Box>
      {items?.map(({ title, credits, costPerCredit, priceIdMonthly, priceIdAnnual }) => (
        <ScrollableBox
          key={title} // Use a unique identifier
          title={title}
          credits={credits || 0}
          costPerCredit={costPerCredit || 0}
          priceIdMonthly={priceIdMonthly}
          priceIdAnnual={priceIdAnnual}
        />
      ))}
    </Box>
  );
}

