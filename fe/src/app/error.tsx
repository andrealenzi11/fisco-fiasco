"use client";

import React, { useEffect } from "react";
import { Container, Typography, Button } from "@mui/material";
import ErrorOutlinedIcon from "@mui/icons-material/ErrorOutlined";

import { useAppServices } from "@/services/AppServicesProvider";

/**
 * Error CSR Component for handling unexpected errors in the application.
 * This component is displayed when an unexpected error occurs while rendering a page.
 * The error is only logged locally (console + in-memory diagnostics): nothing is sent to a server.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const { logger } = useAppServices();

  useEffect(() => {
    logger.error("Errore di rendering", {
      name: error.name,
      message: error.message,
      digest: error.digest,
    });
  }, [error, logger]);

  return (
    <Container sx={{ textAlign: "center", py: 10 }}>
      <ErrorOutlinedIcon sx={{ fontSize: 80, color: "warning.main", mb: 2 }} />
      <Typography variant="h4" component="h1" gutterBottom>
        Si è verificato un errore
      </Typography>
      <Typography color="text.secondary">
        Qualcosa è andato storto durante la visualizzazione della pagina.
        <br />
        Riprova o ricarica la pagina.
      </Typography>
      <Button variant="contained" onClick={() => reset()} sx={{ mt: 4 }}>
        Riprova
      </Button>
    </Container>
  );
}
