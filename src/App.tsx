import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth, testConnection } from './firebase';
import {
  EducationItem,
  EnquiryType,
  FounderProfile,
  McPortfolioItem,
  PageRoute,
  RadioProgramme,
  RadioSettings,
} from './types';
import {
  DEFAULT_EDUCATION_ITEMS,
  DEFAULT_FOUNDER_PROFILE,
  DEFAULT_MC_PORTFOLIO,
  DEFAULT_RADIO_SETTINGS,
} from './data/defaultData';
import {
  checkIsAdminUser,
  deleteEducationItemInCloud,
  fetchEducationItems,
  fetchFounderProfile,
  fetchMcPortfolioItems,
  fetchRadioProgrammes,
  fetchRadioSettings,
  isSuperAdminUser,
} from './services/firestoreService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { AboutPage } from './components/AboutPage';
import { EducationPage } from './components/EducationPage';
import { MarriageConnectPage } from './components/MarriageConnectPage';
import { McPortfolioPage } from './components/McPortfolioPage';
import { RadioProgrammesPage } from './components/RadioProgrammesPage';
import { AdminDashboard } from './components/AdminDashboard';
import { EnquiryModal } from './components/EnquiryModal';

export default function App() {
  const [route, setRoute] = useState<PageRoute>('home');
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  const [profile, setProfile] = useState<FounderProfile>(DEFAULT_FOUNDER_PROFILE);
  const [radioSettings, setRadioSettings] =
    useState<RadioSettings>(DEFAULT_RADIO_SETTINGS);
  const [radioProgrammes, setRadioProgrammes] = useState<RadioProgramme[]>([]);
  const [educationItems, setEducationItems] = useState<EducationItem[]>(
    DEFAULT_EDUCATION_ITEMS
  );
  const [portfolioItems, setPortfolioItems] = useState<McPortfolioItem[]>(
    DEFAULT_MC_PORTFOLIO
  );
  const [cloudSeeded, setCloudSeeded] = useState(true);

  const [selectedEducation, setSelectedEducation] = useState<EducationItem | null>(null);
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquiryType, setEnquiryType] = useState<EnquiryType>(
    EnquiryType.MARRIAGE_CONNECT
  );

  const evaluateAccess = useCallback(async (nextUser: User | null) => {
    setUser(nextUser);
    if (nextUser) {
      try {
        const [adminStatus, ownerStatus] = await Promise.all([
          checkIsAdminUser(nextUser),
          Promise.resolve(isSuperAdminUser(nextUser)),
        ]);
        setIsAdmin(adminStatus);
        setIsSuperAdmin(ownerStatus);
      } catch (err) {
        console.error('Could not verify admin access:', err);
        setIsAdmin(false);
        setIsSuperAdmin(false);
      }
    } else {
      setIsAdmin(false);
      setIsSuperAdmin(false);
    }
    setAuthReady(true);
  }, []);

  const refreshAuthState = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) {
      await evaluateAccess(null);
      return;
    }
    try {
      await current.reload();
      await current.getIdToken(true);
    } catch (err) {
      console.warn('Could not refresh auth token:', err);
    }
    await evaluateAccess(auth.currentUser);
  }, [evaluateAccess]);

  const loadPublicContent = useCallback(async () => {
    const [profileRes, eduRes, mcRes, radioSettingsRes, radioProgsRes] =
      await Promise.allSettled([
        fetchFounderProfile(),
        fetchEducationItems(),
        fetchMcPortfolioItems(),
        fetchRadioSettings(),
        fetchRadioProgrammes(false),
      ]);

    const profileExists =
      profileRes.status === 'fulfilled' && profileRes.value.existsInCloud;
    const eduExists = eduRes.status === 'fulfilled' && eduRes.value.existsInCloud;
    const mcExists = mcRes.status === 'fulfilled' && mcRes.value.existsInCloud;

    if (profileRes.status === 'fulfilled') setProfile(profileRes.value.profile);
    if (eduRes.status === 'fulfilled') setEducationItems(eduRes.value.items);
    if (mcRes.status === 'fulfilled') setPortfolioItems(mcRes.value.items);
    if (radioSettingsRes.status === 'fulfilled') {
      setRadioSettings(radioSettingsRes.value.settings);
    }
    if (radioProgsRes.status === 'fulfilled') {
      setRadioProgrammes(radioProgsRes.value);
    }

    setCloudSeeded(profileExists && eduExists && mcExists);
  }, []);

  useEffect(() => {
    void testConnection();
    void loadPublicContent();
    const handleOnline = () => {
      void loadPublicContent();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [loadPublicContent]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (nextUser) => {
        void evaluateAccess(nextUser);
      },
      (err) => {
        console.error('Auth listener error:', err);
        setAuthReady(true);
      }
    );
    return unsubscribe;
  }, [evaluateAccess]);

  const handleNavigate = (nextRoute: PageRoute) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenEnquiry = (type: EnquiryType = EnquiryType.MARRIAGE_CONNECT) => {
    setEnquiryType(type);
    setEnquiryOpen(true);
  };

  const handleSelectEducationFromHome = (item: EducationItem) => {
    setSelectedEducation(item);
    setRoute('education');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-[#171414]">
        <Header
          currentRoute={route}
          onNavigate={handleNavigate}
          onOpenEnquiry={() => handleOpenEnquiry(EnquiryType.MARRIAGE_CONNECT)}
        />

        <div className="flex-1">
          {route === 'home' && (
            <HomePage
              profile={profile}
              radioSettings={radioSettings}
              educationItems={educationItems}
              portfolioItems={portfolioItems}
              isAdmin={isAdmin}
              onNavigate={handleNavigate}
              onSelectEducation={handleSelectEducationFromHome}
              onOpenEnquiry={handleOpenEnquiry}
            />
          )}

          {route === 'about' && (
            <AboutPage
              profile={profile}
              isAdmin={isAdmin}
              onNavigate={handleNavigate}
              onOpenEnquiry={handleOpenEnquiry}
            />
          )}

          {route === 'education' && (
            <EducationPage
              items={educationItems}
              selectedItem={selectedEducation}
              isAdmin={isAdmin}
              adminName={profile.fullName}
              onSelectItem={setSelectedEducation}
              onDeletePost={async (id) => {
                if (!isAdmin) return;
                await deleteEducationItemInCloud(id);
                setEducationItems((prev) => prev.filter((item) => item.id !== id));
              }}
            />
          )}

          {route === 'marriage-connect' && <MarriageConnectPage profile={profile} />}

          {route === 'mc-portfolio' && <McPortfolioPage items={portfolioItems} />}

          {route === 'radio' && (
            <RadioProgrammesPage
              profile={profile}
              radioSettings={radioSettings}
              programmes={radioProgrammes}
              onOpenEnquiry={handleOpenEnquiry}
            />
          )}

          {route === 'admin' && (
            <AdminDashboard
              authReady={authReady}
              user={user}
              isAdmin={isAdmin}
              isSuperAdmin={isSuperAdmin}
              cloudSeeded={cloudSeeded}
              profile={profile}
              radioSettings={radioSettings}
              radioProgrammes={radioProgrammes}
              educationItems={educationItems}
              portfolioItems={portfolioItems}
              onProfileUpdated={setProfile}
              onRadioSettingsUpdated={setRadioSettings}
              onRadioProgrammesUpdated={setRadioProgrammes}
              onEducationUpdated={setEducationItems}
              onPortfolioUpdated={setPortfolioItems}
              onCloudSeeded={loadPublicContent}
              onRefreshAuthState={refreshAuthState}
              onNavigate={handleNavigate}
            />
          )}
        </div>

        <Footer
          profile={profile}
          onNavigate={handleNavigate}
          onOpenEnquiry={() => handleOpenEnquiry(EnquiryType.MARRIAGE_CONNECT)}
        />

        <EnquiryModal
          open={enquiryOpen}
          initialType={enquiryType}
          onClose={() => setEnquiryOpen(false)}
        />
      </div>
    </ErrorBoundary>
  );
}
