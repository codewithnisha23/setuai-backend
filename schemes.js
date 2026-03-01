const schemes = [
    {
      name: "PM Awas Yojana",
      state: "All",
      minIncome: 0,
      maxIncome: 300000,
      occupation: "Any",
      category: "Any",
      benefits: "Financial assistance up to ₹2.5 lakh for housing.",
      documents: "Aadhaar, Income Certificate, Bank Details",
      steps: "Apply through official PMAY portal or local municipality office."
    },
    {
      name: "PM Kisan Yojana",
      state: "All",
      minIncome: 0,
      maxIncome: 500000,
      occupation: "Farmer",
      category: "Any",
      benefits: "₹6000 per year in 3 installments.",
      documents: "Land Records, Aadhaar, Bank Account",
      steps: "Register on PM Kisan official portal."
    },
    {
      name: "National Scholarship Scheme",
      state: "All",
      minIncome: 0,
      maxIncome: 250000,
      occupation: "Student",
      category: "Any",
      benefits: "Scholarship support for education.",
      documents: "Income Certificate, Marksheet, Aadhaar",
      steps: "Apply through National Scholarship Portal."
    }
  ];
  
  module.exports = schemes;