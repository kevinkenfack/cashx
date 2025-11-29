// Configuration globale de l'application CashX
export const siteConfig = {
  name: "CashX",
  description: "Gestion complète de vos finances personnelles",
  url: "https://cashxpro.vercel.app",
  logo:"/logo.png",
  
  // Configuration des devises supportées
  currencies: [
    { 
      code: "EUR", 
      symbol: "€", 
      name: "Euro",
      position: "after"
    },
    { 
      code: "USD", 
      symbol: "$", 
      name: "Dollar US",
      position: "before"
    },
    { 
      code: "GBP", 
      symbol: "£", 
      name: "Livre sterling",
      position: "before"
    },
    { 
      code: "CAD", 
      symbol: "$", 
      name: "Dollar canadien",
      position: "before"
    },
    { 
      code: "AUD", 
      symbol: "$", 
      name: "Dollar australien",
      position: "before"
    },
    { 
      code: "JPY", 
      symbol: "¥", 
      name: "Yen japonais",
      position: "before"
    },
    { 
      code: "CNY", 
      symbol: "¥", 
      name: "Yuan chinois",
      position: "before"
    },
    { 
      code: "INR", 
      symbol: "₹", 
      name: "Roupie indienne",
      position: "before"
    },
    { 
      code: "NGN", 
      symbol: "₦", 
      name: "Naira nigérian",
      position: "before"
    },
    { 
      code: "GHS", 
      symbol: "₵", 
      name: "Cedi ghanéen",
      position: "before"
    },
    { 
      code: "XAF", 
      symbol: "FCFA", 
      name: "Franc CFA (BEAC)",
      position: "after"
    },
    { 
      code: "XOF", 
      symbol: "FCFA", 
      name: "Franc CFA (BCEAO)",
      position: "after"
    }
  ],
  
  // Comptes par défaut créés lors de l'inscription
  defaultAccounts: [
    { name: "Cash", balance: 0 },
    { name: "Account", balance: 0 },
    { name: "Card", balance: 0 },
    { name: "Orange Money", balance: 0 },
    { name: "MTN Mobile Money", balance: 0 },
    { name: "Paypal", balance: 0 },
    { name: "Binance", balance: 0 },
  ],
  
  // Types de catégories
  categoryTypes: {
    income: "income",
    expense: "expense",
    budget: "budget",
  } as const,
};

export type CurrencyConfig = typeof siteConfig.currencies[0];
export type CategoryType = typeof siteConfig.categoryTypes[keyof typeof siteConfig.categoryTypes];
