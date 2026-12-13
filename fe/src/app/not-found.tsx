"use client";

import React from "react";
import { Container, Typography, Button } from "@mui/material";
import { useRouter } from "next/navigation";

/**
 * NotFound CSR Component for handling 404 errors.
 * This component is displayed when a user navigates to a non-existent page.
 * It provides a user-friendly message and a button to navigate back to the home page.
 */
export default function NotFound() {
  const router = useRouter();
  return (
    <Container sx={{ textAlign: "center", py: 10 }}>
      <Typography variant="h1" color="primary" sx={{ fontWeight: "bold" }}>
        404
      </Typography>
      <Typography variant="h5" gutterBottom>
        Ops! Pagina non trovata.
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 4 }}>
        La risorsa che stai cercando potrebbe essere stata rimossa o l'URL è
        errato.
      </Typography>
      <Button variant="contained" onClick={() => router.push("/")}>
        Torna alla Home
      </Button>
    </Container>
  );
}
