"use client";

import { useState } from "react";
import { Sidebar } from "./sidebar";
import { Overview } from "./overview";
import { AchatForm } from "./achat-form";
import { Historique } from "./historique";
import { TopProduit } from "./top-produit";
import { BilanFinancier } from "./bilan-financier";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Dashboard() {
  const [activeSection, setActiveSection] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderContent = () => {
    switch (activeSection) {
      case "overview":
        return <Overview />;
      case "ajout":
        return (
          <div className="max-w-xl">
            <AchatForm />
          </div>
        );
      case "historique":
        return <Historique />;
      case "top-produit":
        return (
          <div className="max-w-2xl">
            <TopProduit />
          </div>
        );
      case "bilan":
        return (
          <div className="max-w-2xl">
            <BilanFinancier />
          </div>
        );
      default:
        return <Overview />;
    }
  };

  const getSectionTitle = () => {
    switch (activeSection) {
      case "overview":
        return "Vue d'ensemble";
      case "ajout":
        return "Nouvel Achat";
      case "historique":
        return "Historique des Achats";
      case "top-produit":
        return "Top Produits";
      case "bilan":
        return "Bilan Financier";
      default:
        return "Dashboard";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 rounded-lg bg-card border border-border text-foreground"
        aria-label="Toggle menu"
      >
        {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile Overlay */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-30 bg-background/80 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "lg:block",
          mobileMenuOpen ? "block" : "hidden"
        )}
      >
        <Sidebar
          activeSection={activeSection}
          onSectionChange={(section) => {
            setActiveSection(section);
            setMobileMenuOpen(false);
          }}
        />
      </div>

      {/* Main Content */}
      <main className="lg:pl-64 min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-20 bg-background/80 backdrop-blur-md border-b border-border">
          <div className="px-4 lg:px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="lg:ml-0 ml-12">
                <h1 className="text-2xl font-bold text-foreground">{getSectionTitle()}</h1>
                <p className="text-sm text-muted-foreground">
                  Gérez et analysez vos dépenses efficacement
                </p>
              </div>
              <div className="hidden md:flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-sm font-medium">
                  SpendTrack Pro
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
