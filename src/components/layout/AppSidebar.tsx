import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  CreditCard,
  TrendingUp,
  Tag,
  FileText,
  ChevronDown, // ✅ Déjà importé
  PiggyBank,
  Target,
  Bell,
  Shield,
  Link,
} from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { User, LogOut } from "lucide-react";
import { toast } from "sonner";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubItem,
  SidebarMenuSubButton,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import PWAInstallPrompt from "@/components/PWAInstallPrompt";

export function AppSidebar() {
  const { state, isMobile, setOpenMobile } = useSidebar();
  const location = useLocation();
  const isCollapsed = state === "collapsed";
  const [profile, setProfile] = useState<any>(null);
  const [userEmail, setUserEmail] = useState<string>("");
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [isAdmin, setIsAdmin] = useState(false);

  const handleLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  useEffect(() => {
    loadUserProfile();
    loadUnreadNotifications();
  }, []);

  const loadUserProfile = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      setUserEmail(user.email || "");

      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileData) {
        setProfile(profileData);
      }
      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      setIsAdmin((roles || []).some((r: any) => r.role === "admin"));
    } catch (error) {
      console.error("Error loading profile:", error);
    }
  };

  const loadUnreadNotifications = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("notifications")
        .select("id", { count: "exact" })
        .eq("user_id", user.id)
        .eq("is_read", false);

      if (error) throw error;
      setUnreadNotifications(data?.length || 0);
    } catch (error) {
      console.error("Error loading notifications:", error);
    }
  };

  const isActive = (path: string) => location.pathname === path;
  const isParentActive = (paths: string[]) => paths.some(path => location.pathname === path);

  const getInitials = () => {
    if (!profile) return "U";
    const first = profile.first_name?.[0] || "";
    const last = profile.last_name?.[0] || "";
    return (first + last).toUpperCase() || "U";
  };

  const getDisplayName = () => {
    if (!profile) return "Utilisateur";
    return `${profile.first_name || ""} ${profile.last_name || ""}`.trim() || "Utilisateur";
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      toast.success("Déconnexion réussie");
      window.location.href = "/auth/login";
    } catch (error) {
      console.error("Erreur lors de la déconnexion:", error);
      toast.error("Erreur lors de la déconnexion");
    }
  };

  return (
    <TooltipProvider delayDuration={0}>
      <Sidebar collapsible="icon">
        <SidebarContent className="app-sidebar-scroll overflow-y-auto">
        <div className="flex items-center justify-start p-3 w-full">
          {isCollapsed ? (
            <img src="/favicon.png" alt="logo" className="h-6 w-6" />
          ) : (
            <img src="/logo.png" alt="logo" className="h-7" />
          )}
        </div>
        <SidebarGroup>
          <SidebarGroupLabel>Menu Principal</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {/* Dashboard */}
              <SidebarMenuItem>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SidebarMenuButton asChild isActive={isActive("/dashboard")}>
                      <NavLink to="/dashboard" onClick={handleLinkClick}>
                        <LayoutDashboard className="h-5 w-5" />
                        {!isCollapsed && <span className="text-base">Tableau de bord</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </TooltipTrigger>
                  {isCollapsed && (
                    <TooltipContent side="right" className="font-medium">
                      Tableau de bord
                    </TooltipContent>
                  )}
                </Tooltip>
              </SidebarMenuItem>

              {/* Transaction */}
              <SidebarMenuItem>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SidebarMenuButton asChild isActive={isActive("/dashboard/transaction")}>
                      <NavLink to="/dashboard/transaction" onClick={handleLinkClick}>
                        <ArrowLeftRight className="h-5 w-5" />
                        {!isCollapsed && <span className="text-base">Transaction</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </TooltipTrigger>
                  {isCollapsed && (
                    <TooltipContent side="right" className="font-medium">
                      Transaction
                    </TooltipContent>
                  )}
                </Tooltip>
              </SidebarMenuItem>

              {/* Notifications */}
              <SidebarMenuItem>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SidebarMenuButton asChild isActive={isActive("/dashboard/notifications")}>
                      <NavLink to="/dashboard/notifications" onClick={handleLinkClick}>
                        <div className="relative">
                          <Bell className="h-5 w-5" />
                          {unreadNotifications > 0 && (
                            <span className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-destructive-foreground text-xs flex items-center justify-center font-medium">
                              {unreadNotifications}
                            </span>
                          )}
                        </div>
                        {!isCollapsed && (
                          <div className="flex items-center justify-between flex-1">
                            <span className="text-base">Notifications</span>
                            {unreadNotifications > 0 && (
                              <span className="bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full font-medium">
                                {unreadNotifications}
                              </span>
                            )}
                          </div>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </TooltipTrigger>
                  {isCollapsed && (
                    <TooltipContent side="right" className="font-medium">
                      Notifications
                      {unreadNotifications > 0 && ` (${unreadNotifications})`}
                    </TooltipContent>
                  )}
                </Tooltip>
              </SidebarMenuItem>

              {/* Money (Collapsible) */}
              <Collapsible defaultOpen={isParentActive(["/dashboard/income", "/dashboard/expenses"])} className="group/collapsible">
                <SidebarMenuItem>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton>
                          <Wallet className="h-5 w-5" />
                          {!isCollapsed && (
                            <>
                              <span className="text-base">Money</span>
                              <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                            </>
                          )}
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                    </TooltipTrigger>
                    {isCollapsed && (
                      <TooltipContent side="right" className="font-medium">
                        Money
                      </TooltipContent>
                    )}
                  </Tooltip>
                  {!isCollapsed && (
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton asChild isActive={isActive("/dashboard/income")}>
                            <NavLink to="/dashboard/income" onClick={handleLinkClick} className="text-base">Revenus</NavLink>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton asChild isActive={isActive("/dashboard/expenses")}>
                            <NavLink to="/dashboard/expenses" onClick={handleLinkClick} className="text-base">Dépenses</NavLink>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  )}
                </SidebarMenuItem>
              </Collapsible>

              {/* Comptes */}
              <SidebarMenuItem>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SidebarMenuButton asChild isActive={isActive("/dashboard/accounts")}>
                      <NavLink to="/dashboard/accounts" onClick={handleLinkClick}>
                        <CreditCard className="h-5 w-5" />
                        {!isCollapsed && <span className="text-base">Comptes</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </TooltipTrigger>
                  {isCollapsed && (
                    <TooltipContent side="right" className="font-medium">
                      Comptes
                    </TooltipContent>
                  )}
                </Tooltip>
              </SidebarMenuItem>

              {/* Budget */}
              <SidebarMenuItem>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <SidebarMenuButton asChild isActive={isActive("/dashboard/budget")}>
                      <NavLink to="/dashboard/budget" onClick={handleLinkClick}>
                        <TrendingUp className="h-5 w-5" />
                        {!isCollapsed && <span className="text-base">Budget</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </TooltipTrigger>
                  {isCollapsed && (
                    <TooltipContent side="right" className="font-medium">
                      Budget
                    </TooltipContent>
                  )}
                </Tooltip>
              </SidebarMenuItem>

              {/* Épargne (Collapsible) */}
              <Collapsible defaultOpen={isParentActive(["/dashboard/savings", "/dashboard/savings-goals"])} className="group/collapsible">
                <SidebarMenuItem>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton>
                          <PiggyBank className="h-5 w-5" />
                          {!isCollapsed && (
                            <>
                              <span className="text-base">Épargne</span>
                              <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                            </>
                          )}
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                    </TooltipTrigger>
                    {isCollapsed && (
                      <TooltipContent side="right" className="font-medium">
                        Épargne
                      </TooltipContent>
                    )}
                  </Tooltip>
                  {!isCollapsed && (
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton asChild isActive={isActive("/dashboard/savings")}>
                            <NavLink to="/dashboard/savings" onClick={handleLinkClick} className="text-base">Comptes d'épargne</NavLink>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton asChild isActive={isActive("/dashboard/savings-goals")}>
                            <NavLink to="/dashboard/savings-goals" onClick={handleLinkClick} className="text-base">Objectifs d'épargne</NavLink>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  )}
                </SidebarMenuItem>
              </Collapsible>

              {/* Catégories (Collapsible) */}
              <Collapsible defaultOpen={isParentActive(["/dashboard/categories/expense", "/dashboard/categories/income"])} className="group/collapsible">
                <SidebarMenuItem>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton>
                          <Tag className="h-5 w-5" />
                          {!isCollapsed && (
                            <>
                              <span className="text-base">Catégories</span>
                              <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                            </>
                          )}
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                    </TooltipTrigger>
                    {isCollapsed && (
                      <TooltipContent side="right" className="font-medium">
                        Catégories
                      </TooltipContent>
                    )}
                  </Tooltip>
                  {!isCollapsed && (
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton asChild isActive={isActive("/dashboard/categories/expense")}>
                            <NavLink to="/dashboard/categories/expense" onClick={handleLinkClick} className="text-base">Catégorie de Dépense</NavLink>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton asChild isActive={isActive("/dashboard/categories/income")}>
                            <NavLink to="/dashboard/categories/income" onClick={handleLinkClick} className="text-base">Catégorie de Revenu</NavLink>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  )}
                </SidebarMenuItem>
              </Collapsible>

              {/* Rapports (Collapsible) */}
              <Collapsible className="group/collapsible">
                <SidebarMenuItem>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton>
                          <FileText className="h-5 w-5" />
                          {!isCollapsed && (
                            <>
                              <span className="text-base">Rapports</span>
                              <ChevronDown className="ml-auto h-4 w-4 transition-transform group-data-[state=open]/collapsible:rotate-180" />
                            </>
                          )}
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                    </TooltipTrigger>
                    {isCollapsed && (
                      <TooltipContent side="right" className="font-medium">
                        Rapports
                      </TooltipContent>
                    )}
                  </Tooltip>
                  {!isCollapsed && (
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton asChild isActive={isActive("/dashboard/reports/income-vs-expense")}>
                            <NavLink to="/dashboard/reports/income-vs-expense" onClick={handleLinkClick} className="text-base">Revenues Vs Dépenses</NavLink>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton asChild isActive={isActive("/dashboard/reports/income-calendar")}>
                            <NavLink to="/dashboard/reports/income-calendar" onClick={handleLinkClick} className="text-base">Calendrier des revenus</NavLink>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton asChild isActive={isActive("/dashboard/reports/expense-calendar")}>
                            <NavLink to="/dashboard/reports/expense-calendar" onClick={handleLinkClick} className="text-base">Calendrier des depenses</NavLink>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton asChild isActive={isActive("/dashboard/reports/income-reports")}>
                            <NavLink to="/dashboard/reports/income-reports" onClick={handleLinkClick} className="text-base">Rapports des Revenus</NavLink>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                        <SidebarMenuSubItem>
                          <SidebarMenuSubButton asChild isActive={isActive("/dashboard/reports/expense-reports")}>
                            <NavLink to="/dashboard/reports/expense-reports" onClick={handleLinkClick} className="text-base">Rapports des Depenses</NavLink>
                          </SidebarMenuSubButton>
                        </SidebarMenuSubItem>
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  )}
                </SidebarMenuItem>
              </Collapsible>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-6">
          <PWAInstallPrompt placement="sidebar" />
        </div>

        <SidebarGroup className="mt-auto border-t border-border/40 pt-3">
        <SidebarGroupContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <SidebarMenuButton 
                    className={`w-full !h-auto flex items-center gap-3 hover:bg-accent/80 transition-all duration-200 rounded-lg group relative overflow-hidden ${isCollapsed ? 'justify-center p-2' : 'p-3'}`}
                  >
                    {/* Effet de background au survol qui couvre toute la zone */}
                    <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-primary/10 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-lg" />
                    
                    <Avatar className="h-10 w-10 shrink-0 ring-2 ring-border/50 group-hover:ring-primary/40 transition-all duration-200 relative z-10">
                      <AvatarImage src={profile?.avatar_url} />
                      <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">
                        {getInitials()}
                      </AvatarFallback>
                    </Avatar>
                    
                    {!isCollapsed && (
                      <div className="flex flex-col items-start min-w-0 flex-1 overflow-hidden relative z-10 gap-0.5">
                        <span className="text-sm font-semibold truncate w-full text-foreground group-hover:text-primary transition-colors duration-200 leading-tight">
                          {getDisplayName()}
                        </span>
                        <span className="text-xs text-muted-foreground/80 truncate w-full group-hover:text-foreground/60 transition-colors duration-200 leading-tight">
                          {userEmail}
                        </span>
                      </div>
                    )}
                    
                    {!isCollapsed && (
                      <ChevronDown className="h-4 w-4 text-muted-foreground/60 group-hover:text-primary transition-all duration-200 group-hover:-translate-y-0.5 relative z-10 shrink-0 ml-auto" />
                    )}
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel className="text-base font-semibold">Mon compte</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <NavLink 
                      to="/dashboard/profile" 
                      onClick={handleLinkClick} 
                      className="cursor-pointer text-base py-2.5 flex items-center"
                    >
                      <User className="mr-2 h-5 w-5" />
                      Profil
                    </NavLink>
                  </DropdownMenuItem>
                  {isAdmin && (
                  <DropdownMenuItem asChild>
                    <NavLink
                      to="/dashboard/admin"
                      onClick={handleLinkClick}
                      className="cursor-pointer text-base py-3 flex items-center gap-3 group"
                    >
                      {/* Bordure gauche verte */}
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-income" />
                      
                      {/* Icône */}
                      <Shield className="h-5 w-5 text-income ml-1 group-hover:scale-105 transition-transform" />
                      
                      {/* Texte et badge */}
                      <span className="font-semibold text-income">Administration</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-income/20 text-income font-bold uppercase">
                        Admin
                      </span>
                    </NavLink>
                  </DropdownMenuItem>
                )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={handleLogout} 
                    className="text-destructive cursor-pointer text-base py-2.5 flex items-center hover:text-destructive focus:text-destructive hover:bg-destructive/10"
                  >
                    <LogOut className="mr-2 h-5 w-5" />
                    Déconnexion
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarGroupContent>
      </SidebarGroup>
      </SidebarContent>
    </Sidebar>
    </TooltipProvider>
  );
}
