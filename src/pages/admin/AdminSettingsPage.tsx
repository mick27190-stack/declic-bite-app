import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useAdmin } from '@/contexts/AdminContext';
import { useRestaurantClosures } from '@/hooks/useRestaurantClosures';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Plus, Trash2, ShieldAlert, Calendar, FlaskConical, Power, Wallet, Bell, ArrowUpDown, Check, GripVertical, ChevronUp, ChevronDown } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import NotificationBell from '@/components/admin/NotificationBell';
import AlarmSettingsCard from '@/components/admin/AlarmSettingsCard';
import OpeningHoursCard from '@/components/admin/OpeningHoursCard';
import { useOrderTestMode } from '@/hooks/useOrderTestMode';
import { toast } from '@/hooks/use-toast';
import { closureStatus, parisInputToIso, validateClosurePeriod } from '@/lib/closureSchedule';

const SETTINGS_ORDER_KEY = 'admin_settings_section_order';
const DEFAULT_SECTIONS = ['test', 'wallets', 'notifications', 'alarm', 'hours', 'closure', 'active-closures'] as const;
type SectionId = typeof DEFAULT_SECTIONS[number];

export default function AdminSettingsPage() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { isSuperAdmin, isSiteAdminConches, isSiteAdminBeaumont, isAnyAdmin, loading: adminLoading } = useAdmin();
  const { closures, loading: closuresLoading, addClosure, toggleClosure, deleteClosure } = useRestaurantClosures();

  const [newSite, setNewSite] = useState('all');
  const [newType, setNewType] = useState<'orders' | 'site'>('orders');
  const [newReason, setNewReason] = useState('');
  const [newEndAt, setNewEndAt] = useState('');
  const [newStartAt, setNewStartAt] = useState('');
  const [scheduleMode, setScheduleMode] = useState('immediate');
  const [closureNow, setClosureNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setClosureNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);
  const [submitting, setSubmitting] = useState(false);
  const { activeUntil, isTestModeActive, enable: enableTestMode, disable: disableTestMode } = useOrderTestMode();
  const [testMinutes, setTestMinutes] = useState('30');
  const [testSubmitting, setTestSubmitting] = useState(false);
  const [walletSubmitting, setWalletSubmitting] = useState(false);
  type WalletRow = { domain: string; registered?: boolean; apple_pay?: string | null; google_pay?: string | null; error?: string };
  const [walletReport, setWalletReport] = useState<Record<string, WalletRow[] | { error: string }> | null>(null);
  const [reorderMode, setReorderMode] = useState(false);
  const [dragged, setDragged] = useState<SectionId | null>(null);
  const [sectionOrder, setSectionOrder] = useState<SectionId[]>(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(SETTINGS_ORDER_KEY) ?? '[]');
      if (Array.isArray(stored)) {
        const valid = stored.filter((id): id is SectionId => DEFAULT_SECTIONS.includes(id as SectionId));
        return [...new Set(valid), ...DEFAULT_SECTIONS.filter((id) => !valid.includes(id))];
      }
    } catch { /* local storage may be unavailable */ }
    return [...DEFAULT_SECTIONS];
  });

  const persistSectionOrder = (next: SectionId[]) => {
    setSectionOrder(next);
    try { localStorage.setItem(SETTINGS_ORDER_KEY, JSON.stringify(next)); } catch { /* keep current session order */ }
  };

  const moveSection = (id: SectionId, target: SectionId, visible: SectionId[]) => {
    if (id === target) return;
    const reordered = [...visible];
    const from = reordered.indexOf(id);
    const to = reordered.indexOf(target);
    if (from < 0 || to < 0) return;
    reordered.splice(to, 0, reordered.splice(from, 1)[0]);
    let index = 0;
    persistSectionOrder(sectionOrder.map((entry) => visible.includes(entry) ? reordered[index++] : entry));
  };

  const registerWalletDomains = async () => {
    setWalletSubmitting(true);
    setWalletReport(null);
    try {
      const domains = Array.from(new Set([
        'declicpizza.fr',
        'www.declicpizza.fr',
        'declic-pizza-app.lovable.app',
        window.location.hostname,
      ]));
      const { data, error } = await supabase.functions.invoke('stripe-payment-domains', {
        body: { domains },
      });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      setWalletReport(data.report as Record<string, WalletRow[]>);
      toast({
        title: 'Domaines Apple Pay / Google Pay enregistrés',
        description: 'Les wallets sont activés sur les comptes Conches et Beaumont.',
      });
    } catch (err) {
      toast({
        title: 'Échec de l\'enregistrement',
        description: err instanceof Error ? err.message : 'Erreur inconnue',
        variant: 'destructive',
      });
    } finally {
      setWalletSubmitting(false);
    }
  };


  // Tick à la seconde pour le compte à rebours du mode test.
  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    if (!isTestModeActive) return;
    const interval = window.setInterval(() => setNowTick(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [isTestModeActive]);

  const remainingMs = isTestModeActive && activeUntil
    ? Math.max(0, new Date(activeUntil).getTime() - nowTick)
    : 0;
  const totalSec = Math.floor(remainingMs / 1000);
  const countdownLabel = [
    totalSec >= 3600 ? Math.floor(totalSec / 3600) : null,
    Math.floor((totalSec % 3600) / 60),
    totalSec % 60,
  ]
    .filter((v): v is number => v !== null)
    .map((v) => String(v).padStart(2, '0'))
    .join(':');

  // Désactivation automatique : dès que le compte à rebours atteint zéro,
  // le mode redevient inactif (isTestModeActive repasse à false) et on
  // confirme immédiatement. On distingue l'expiration (activeUntil encore
  // renseigné) de la désactivation manuelle (activeUntil remis à null,
  // déjà confirmée par un toast dans handleToggleTestMode).
  const wasTestModeActive = useRef(false);
  useEffect(() => {
    if (wasTestModeActive.current && !isTestModeActive && activeUntil) {
      toast({
        title: 'Mode test terminé',
        description: 'Le délai est écoulé : les horaires normaux (18h–22h) sont de nouveau appliqués.',
      });
    }
    wasTestModeActive.current = isTestModeActive;
  }, [isTestModeActive, activeUntil]);

  const handleToggleTestMode = async (checked: boolean) => {
    setTestSubmitting(true);
    const error = checked
      ? await enableTestMode(Number(testMinutes) || 30, user?.id)
      : await disableTestMode();
    setTestSubmitting(false);
    if (error) {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
      return;
    }
    toast({
      title: checked ? 'Mode test activé' : 'Mode test désactivé',
      description: checked
        ? `Les commandes sont ouvertes pendant ${Number(testMinutes) || 30} minutes.`
        : 'Les horaires normaux (18h-22h) sont de nouveau appliqués.',
    });
  };

  useEffect(() => {
    if (!authLoading && !adminLoading) {

      if (!user) navigate('/auth');
      else if (!isAnyAdmin) navigate('/');
    }
  }, [user, isAnyAdmin, authLoading, adminLoading]);

  // Préférences d'alertes par site, enregistrées sur le compte.
  const [notifyConches, setNotifyConches] = useState(true);
  const [notifyBeaumont, setNotifyBeaumont] = useState(true);
  const [prefsLoading, setPrefsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from('admin_notification_prefs')
        .select('notify_conches, notify_beaumont')
        .eq('user_id', user.id)
        .maybeSingle();
      if (cancelled) return;
      if (data) {
        setNotifyConches(data.notify_conches);
        setNotifyBeaumont(data.notify_beaumont);
      }
      setPrefsLoading(false);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const savePrefs = async (next: { notify_conches: boolean; notify_beaumont: boolean }) => {
    if (!user) return;
    const prev = { notify_conches: notifyConches, notify_beaumont: notifyBeaumont };
    setNotifyConches(next.notify_conches);
    setNotifyBeaumont(next.notify_beaumont);
    const { error } = await supabase
      .from('admin_notification_prefs')
      .upsert({ user_id: user.id, ...next, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
    if (error) {
      setNotifyConches(prev.notify_conches);
      setNotifyBeaumont(prev.notify_beaumont);
      toast({ title: 'Enregistrement impossible', description: error.message, variant: 'destructive' });
      return;
    }
    window.dispatchEvent(new CustomEvent('admin-notification-prefs-changed', { detail: next }));
    toast({ title: 'Préférences enregistrées' });
  };

  const handleAdd = async () => {
    if (!newReason.trim() || !user) return;
    let start: string | null;
    let end: string | null;
    try {
      start = scheduleMode === 'scheduled' && newStartAt ? parisInputToIso(newStartAt) : null;
      end = newEndAt ? parisInputToIso(newEndAt) : null;
      const error = validateClosurePeriod(start, end, scheduleMode === 'scheduled');
      if (error) throw new Error(error);
    } catch (error) {
      toast({ title: 'Période invalide', description: (error as Error).message, variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    const { error } = await addClosure({
      site: newSite,
      closure_type: newType,
      reason: newReason.trim(),
      start_at: start,
      end_at: end,
      created_by: user.id,
    });
    setSubmitting(false);
    if (error) {
      toast({ title: 'Enregistrement impossible', description: 'Le blocage n’a pas été enregistré. Réessayez.', variant: 'destructive' });
      return;
    }
    toast({ title: scheduleMode === 'scheduled' ? 'Blocage programmé' : 'Blocage activé' });
    setNewReason('');
    setNewEndAt('');
    setNewStartAt('');
  };

  // Détermine quels sites l'admin peut gérer
  const availableSites = isSuperAdmin
    ? [{ value: 'all', label: 'Tous les sites' }, { value: 'conches', label: 'Conches' }, { value: 'beaumont', label: 'Beaumont' }]
    : isSiteAdminConches
    ? [{ value: 'conches', label: 'Conches' }]
    : isSiteAdminBeaumont
    ? [{ value: 'beaumont', label: 'Beaumont' }]
    : [];

  if (authLoading || adminLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
      </div>
    );
  }

  const siteLabel = (site: string) => {
    if (site === 'all') return 'Tous les sites';
    return site.charAt(0).toUpperCase() + site.slice(1);
  };

  const visibleSections = sectionOrder.filter((id) => {
    if (id === 'test' || id === 'wallets') return isSuperAdmin;
    if (id === 'notifications') return (isSuperAdmin || isSiteAdminConches) && (isSuperAdmin || isSiteAdminBeaumont);
    return true;
  });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/admin')} aria-label="Retour à l’administration">
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-bold text-primary">Paramètres</h1>
              <p className="text-sm text-muted-foreground">Blocage des commandes</p>
            </div>
          </div>
          <NotificationBell />
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl space-y-6">
        <div className="flex justify-end gap-2">
          {reorderMode && (
            <Button variant="ghost" size="sm" onClick={() => persistSectionOrder([...DEFAULT_SECTIONS])}>Réinitialiser</Button>
          )}
          <Button variant={reorderMode ? 'default' : 'outline'} size="sm" onClick={() => setReorderMode((value) => !value)}>
            {reorderMode ? <><Check className="h-4 w-4 mr-2" /> Terminé</> : <><ArrowUpDown className="h-4 w-4 mr-2" /> Réorganiser</>}
          </Button>
        </div>
        {visibleSections.map((id, index) => {
          const sections: Record<SectionId, React.ReactNode> = {
            'test': (
              <Card className={isTestModeActive ? 'border-amber-500/50 bg-amber-500/5' : undefined}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <FlaskConical className="h-5 w-5 text-amber-600" />
                Mode test (hors horaires)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Ouvre temporairement la création de commandes en dehors de 18h–22h (et le lundi)
                pour tester le paiement en production. Les fermetures et blocages de site restent
                appliqués. Le mode s'éteint automatiquement à la fin du délai.
              </p>

              <div className="space-y-2">
                <Label>Durée</Label>
                <Select value={testMinutes} onValueChange={setTestMinutes} disabled={isTestModeActive}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 heure</SelectItem>
                    <SelectItem value="120">2 heures</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="rounded-lg border p-3">
                <div>
                  <p className="text-sm font-medium">
                    {isTestModeActive ? 'Mode test actif' : 'Mode test désactivé'}
                  </p>
                  {isTestModeActive && activeUntil && (
                    <p className="text-xs text-muted-foreground">
                      Jusqu'à{' '}
                      {new Date(activeUntil).toLocaleTimeString('fr-FR', {
                        timeZone: 'Europe/Paris',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      (heure de Paris)
                    </p>
                  )}
                </div>
              </div>

              <Button
                  type="button"
                  variant={isTestModeActive ? 'destructive' : 'default'}
                  className="w-full text-xs sm:text-sm leading-tight whitespace-normal break-words"
                  disabled={testSubmitting}
                  onClick={() => handleToggleTestMode(!isTestModeActive)}
                >
                  <Power className="h-4 w-4 mr-2 shrink-0" />
                  {testSubmitting
                    ? 'Mise à jour…'
                    : isTestModeActive
                      ? `Mode test actif — ${countdownLabel} restantes (désactiver)`
                      : `Activer le mode test pendant ${testMinutes === '60' ? '1 heure' : testMinutes === '120' ? '2 heures' : `${testMinutes} minutes`}`}
                </Button>

              {isTestModeActive && (
                <p className="text-xs text-amber-700">
                  ⚠️ De vrais clients peuvent commander pendant cette fenêtre. Désactivez le mode
                  dès la fin du test.
                </p>
              )}
            </CardContent>
          </Card>
            ),
            'wallets': (
              <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Wallet className="h-5 w-5 text-primary" />
                Apple Pay / Google Pay
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Les wallets ne s'affichent au paiement que si les domaines du site sont enregistrés
                sur les deux comptes de paiement. Lancez la vérification après chaque changement de
                domaine.
              </p>
              <Button onClick={registerWalletDomains} disabled={walletSubmitting}>
                {walletSubmitting ? 'Vérification...' : 'Activer / vérifier les wallets'}
              </Button>
              {walletReport && (
                <div className="space-y-3">
                  {Object.entries(walletReport).map(([site, rows]) => (
                    <div key={site} className="rounded-lg border p-3 space-y-2">
                      <p className="text-sm font-semibold capitalize">{site}</p>
                      {Array.isArray(rows) ? (
                        rows.map((row) => (
                          <div key={row.domain} className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-medium">{row.domain}</span>
                            {row.error ? (
                              <span className="text-destructive">{row.error}</span>
                            ) : (
                              <>
                                <span className={row.apple_pay === 'active' ? 'text-primary' : 'text-muted-foreground'}>
                                  Apple Pay : {row.apple_pay ?? 'inactif'}
                                </span>
                                <span className={row.google_pay === 'active' ? 'text-primary' : 'text-muted-foreground'}>
                                  Google Pay : {row.google_pay ?? 'inactif'}
                                </span>
                              </>
                            )}
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-destructive">{rows.error}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}

            </CardContent>
          </Card>
            ),
            'notifications': (
              <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Bell className="h-5 w-5 text-primary" />
                Recevoir les alertes de
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Choisissez les sites dont vous souhaitez recevoir les notifications
                (nouvelles commandes, messages, livraisons, factures). Ce réglage est propre à votre compte.
              </p>
              {(isSuperAdmin || isSiteAdminConches) && (
                <div className="flex items-center justify-between">
                  <Label htmlFor="notify-conches">Conches</Label>
                  <Switch
                    id="notify-conches"
                    checked={notifyConches}
                    disabled={prefsLoading}
                    onCheckedChange={(v) => savePrefs({ notify_conches: v, notify_beaumont: notifyBeaumont })}
                  />
                </div>
              )}
              {(isSuperAdmin || isSiteAdminBeaumont) && (
                <div className="flex items-center justify-between">
                  <Label htmlFor="notify-beaumont">Beaumont</Label>
                  <Switch
                    id="notify-beaumont"
                    checked={notifyBeaumont}
                    disabled={prefsLoading}
                    onCheckedChange={(v) => savePrefs({ notify_conches: notifyConches, notify_beaumont: v })}
                  />
                </div>
              )}
              {!notifyConches && !notifyBeaumont && (
                <p className="text-sm text-destructive">
                  Toutes vos alertes sont désactivées : vous ne recevrez plus aucune notification.
                </p>
              )}
            </CardContent>
          </Card>
            ),
            'alarm': (
              <AlarmSettingsCard />
            ),
            'hours': (
              <OpeningHoursCard />
            ),
            'closure': (
              <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-destructive" />
              {newType === 'site' ? 'Fermeture du/des sites' : 'Bloquer les commandes'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Type de blocage</Label>
              <Select value={newType} onValueChange={(v) => setNewType(v as 'orders' | 'site')}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="orders">Blocage des commandes</SelectItem>
                  <SelectItem value="site">Fermeture du/des sites</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {newType === 'site'
                  ? 'Commandes en ligne bloquées et bouton d’appel désactivé pour le(s) site(s) concerné(s).'
                  : 'Commandes en ligne bloquées, les clients peuvent toujours appeler le site.'}
              </p>
            </div>

            <div className="space-y-2">

              <Label>Site concerné</Label>
              <Select value={newSite} onValueChange={setNewSite}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {availableSites.map(s => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Message affiché aux clients</Label>
              <Textarea
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="Ex: Fermeture exceptionnelle pour congés du 15 au 22 août."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="closure-mode">Déclenchement</Label>
              <Select value={scheduleMode} onValueChange={setScheduleMode}>
                <SelectTrigger id="closure-mode"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="immediate">Immédiat</SelectItem>
                  <SelectItem value="scheduled">Programmé</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {scheduleMode === 'scheduled' && (
              <div className="space-y-2">
                <Label htmlFor="closure-start">Date et heure de début</Label>
                <Input id="closure-start" type="datetime-local" value={newStartAt} onChange={e => setNewStartAt(e.target.value)} />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="closure-end" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {scheduleMode === 'scheduled' ? 'Date et heure de fin' : 'Date et heure de fin (optionnel)'}
              </Label>
              <Input
                id="closure-end"
                type="datetime-local"
                value={newEndAt}
                onChange={(e) => setNewEndAt(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                {scheduleMode === 'scheduled' ? 'Le blocage commence et se termine automatiquement aux dates indiquées.' : "Laissez vide pour un blocage jusqu'à désactivation manuelle."}
              </p>
              <p className="text-xs text-muted-foreground">Toutes les heures sont en heure de Paris. Les horaires habituels du restaurant restent inchangés.</p>
            </div>

            <Button
              onClick={handleAdd}
              disabled={!newReason.trim() || submitting || (scheduleMode === 'scheduled' && (!newStartAt || !newEndAt))}
              className="w-full"
            >
              <Plus className="h-4 w-4 mr-2" />
              {scheduleMode === 'scheduled' ? 'Programmer le blocage' : 'Activer le blocage'}
            </Button>
          </CardContent>
        </Card>
            ),
            'active-closures': (
              <Card>
          <CardHeader>
            <CardTitle className="text-lg">Blocages et fermetures</CardTitle>
          </CardHeader>
          <CardContent>
            {closuresLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
              </div>
            ) : closures.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Aucun blocage actif. Les commandes sont ouvertes.
              </p>
            ) : (
              <div className="space-y-3">
                {closures.map((closure) => (
                  <div
                    key={closure.id}
                    className={`rounded-lg border p-4 space-y-2 ${
                      closure.is_active ? 'border-destructive/30 bg-destructive/5' : 'border-border bg-muted/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={closure.is_active ? 'destructive' : 'secondary'} className="text-xs">
                            {{ active: 'En cours', scheduled: 'Programmé', ended: 'Terminé', inactive: 'Désactivé' }[closureStatus(closure, closureNow)]}
                          </Badge>
                          <Badge variant="outline" className="text-xs capitalize">
                            {siteLabel(closure.site)}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {closure.closure_type === 'site' ? 'Fermeture du site' : 'Blocage des commandes'}
                          </Badge>

                        </div>
                        <p className="text-sm text-foreground">{closure.reason}</p>
                        {closure.start_at && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Début : {new Date(closure.start_at).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </p>
                        )}
                        {closure.end_at && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Jusqu'au {new Date(closure.end_at).toLocaleDateString('fr-FR', { timeZone: 'Europe/Paris', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Switch
                          checked={closure.is_active}
                          onCheckedChange={(checked) => toggleClosure(closure.id, checked)}
                          aria-label={`${closure.is_active ? 'Désactiver' : 'Activer'} la fermeture ${closure.site}`}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-11 w-11 text-destructive hover:text-destructive"
                          onClick={() => deleteClosure(closure.id)}
                          aria-label={`Supprimer la fermeture ${closure.site}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
            ),
          };
          return (
            <div
              key={id}
              onDragOver={(event) => { if (reorderMode && dragged) event.preventDefault(); }}
              onDrop={(event) => {
                event.preventDefault();
                if (dragged) moveSection(dragged, id, visibleSections);
                setDragged(null);
              }}
              className={reorderMode ? 'border border-primary/40 rounded-lg p-2' : undefined}
            >
              {reorderMode && (
                <div className="flex items-center justify-between gap-2 pb-2">
                  <div
                    draggable
                    onDragStart={(event) => { event.dataTransfer.effectAllowed = 'move'; setDragged(id); }}
                    onDragEnd={() => setDragged(null)}
                    className="flex items-center gap-2 px-2 text-sm text-muted-foreground cursor-grab active:cursor-grabbing touch-none"
                    aria-label="Glisser pour déplacer"
                  >
                    <GripVertical className="h-5 w-5" />
                    <span>Déplacer</span>
                  </div>
                  <div className="flex gap-1">
                    <Button variant="outline" size="icon" className="h-11 w-11" aria-label="Monter" disabled={index === 0} onClick={() => moveSection(id, visibleSections[index - 1], visibleSections)}><ChevronUp className="h-4 w-4" /></Button>
                    <Button variant="outline" size="icon" className="h-11 w-11" aria-label="Descendre" disabled={index === visibleSections.length - 1} onClick={() => moveSection(id, visibleSections[index + 1], visibleSections)}><ChevronDown className="h-4 w-4" /></Button>
                  </div>
                </div>
              )}
              {sections[id]}
            </div>
          );
        })}
      </main>
    </div>
  );
}
