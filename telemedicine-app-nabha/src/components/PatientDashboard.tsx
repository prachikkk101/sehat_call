import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Input } from './ui/input'; 
import { Alert, AlertDescription } from './ui/alert';
import { 
  Calendar, 
  Video, 
  MapPin, 
  Phone, 
  Heart,
  AlertCircle,
  CheckCircle,
  User,
  LogOut,
  Pill,
  Activity,
  Headphones,
  Wifi,
  WifiOff,
  ShoppingBag, 
  Search 
} from 'lucide-react';

// Assuming these components exist and are correctly imported:
import { SymptomChecker } from './SymptomChecker';
import { AppointmentBooking } from './AppointmentBooking';
import { HealthRecords } from './HealthRecords';
import { ConsultationModal } from './ConsultationModal';

// --- Interfaces ---

interface User {
  id: string;
  name: string;
  role: 'patient' | 'doctor' | 'pharmacy';
  phone: string;
  language: 'en' | 'hi' | 'pa';
}

interface PatientDashboardProps {
  user: User;
  onLogout: () => void;
  language: 'en' | 'hi' | 'pa';
  isOnline: boolean;
}

interface Appointment {
  id: string;
  doctorName: string;
  date: string;
  time: string;
  type: 'video' | 'audio' | 'in-person';
  status: 'upcoming' | 'completed' | 'cancelled';
  symptoms: string;
}

interface HealthMetric {
  type: string;
  value: string;
  date: string;
  status: 'normal' | 'attention' | 'critical';
}

interface AvailableMedicine {
    id: string;
    name: string;
    description: string;
    price: number;
    availability: 'in-stock' | 'low-stock' | 'out-of-stock';
}

interface NearbyPharmacy {
    id: string;
    name: string;
    address: string;
    phone: string;
    distance: string;
}

// --- Component 1: Medicine Availability (Order Section) ---
const MedicineAvailability = ({ t, isOnline }: { t: any, isOnline: boolean }) => {
    const [selectedMedicine, setSelectedMedicine] = useState<AvailableMedicine | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isOrderPlaced, setIsOrderPlaced] = useState(false);

    const availableMedicines: AvailableMedicine[] = [
        { id: 'm1', name: 'Paracetamol 500mg', description: 'Pain and fever relief.', price: 15.00, availability: 'in-stock' },
        { id: 'm2', name: 'Amoxicillin 250mg', description: 'Antibiotic for bacterial infections.', price: 45.00, availability: 'in-stock' },
        { id: 'm3', name: 'Omeprazole 20mg', description: 'Treats stomach acid issues.', price: 35.00, availability: 'low-stock' },
        { id: 'm4', name: 'Dolo 650', description: 'Strong fever and pain reliever.', price: 20.00, availability: 'in-stock' },
        { id: 'm5', name: 'Vitamin C Tablets', description: 'Immunity booster.', price: 80.00, availability: 'out-of-stock' },
    ];

    const filteredMedicines = availableMedicines.filter(med =>
        med.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        med.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleOrderNow = () => {
        if (!selectedMedicine || !isOnline) return;

        console.log(`Placing order for: ${selectedMedicine.name}`);
        
        setTimeout(() => {
            setIsOrderPlaced(true);
            setSelectedMedicine(null);
        }, 500);
    };

    const getAvailabilityBadge = (availability: string) => {
        switch (availability) {
            case 'in-stock': return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">In Stock</Badge>;
            case 'low-stock': return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Low Stock</Badge>;
            case 'out-of-stock': return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Out of Stock</Badge>;
            default: return <Badge variant="secondary">Check</Badge>;
        }
    };

    if (isOrderPlaced) {
        return (
            <Card className="text-center p-8 bg-green-50 border-green-300">
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <CardTitle className="mb-2 text-2xl">Order Placed Successfully! 🎉</CardTitle>
                <CardDescription className="mb-4">
                    Your order has been forwarded to the nearest pharmacy.
                </CardDescription>
                <Button onClick={() => { setIsOrderPlaced(false); }}>
                    Continue Shopping
                </Button>
            </Card>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center space-x-2">
                            <Pill className="h-5 w-5" />
                            Medicine List
                        </CardTitle>
                        <CardDescription>
                            Select a medicine to view details and order.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="relative mb-4">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <Input
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search medicine name or description..."
                                className="pl-10"
                            />
                        </div>

                        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                            {filteredMedicines.length > 0 ? (
                                filteredMedicines.map((medicine) => (
                                    <div
                                        key={medicine.id}
                                        className={`p-4 border rounded-lg flex items-center justify-between cursor-pointer transition-colors ${
                                            selectedMedicine?.id === medicine.id
                                                ? 'bg-blue-100 border-blue-400 shadow-md'
                                                : 'bg-white hover:bg-gray-50'
                                        }`}
                                        onClick={() => setSelectedMedicine(medicine)}
                                    >
                                        <div>
                                            <h4 className="font-medium">{medicine.name}</h4>
                                            <p className="text-sm text-gray-600">{medicine.description}</p>
                                        </div>
                                        <div className="text-right flex items-center space-x-4">
                                            <div className="font-bold text-lg">₹{medicine.price.toFixed(2)}</div>
                                            {getAvailabilityBadge(medicine.availability)}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <p className="text-gray-500 text-center py-8">No medicines found matching "{searchQuery}"</p>
                            )}
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="lg:col-span-1">
                <Card className="sticky top-4">
                    <CardHeader>
                        <CardTitle className="text-blue-600">Order Summary</CardTitle>
                        <CardDescription>Confirm your selected medicine.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {selectedMedicine ? (
                            <>
                                <h3 className="text-xl font-bold">{selectedMedicine.name}</h3>
                                <p className="text-sm text-gray-600">{selectedMedicine.description}</p>
                                <hr />
                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-semibold">Price:</span>
                                    <span className="text-2xl font-extrabold text-green-700">
                                        ₹{selectedMedicine.price.toFixed(2)}
                                    </span>
                                </div>
                                
                                {getAvailabilityBadge(selectedMedicine.availability)}

                                <Alert variant={selectedMedicine.availability === 'in-stock' ? 'default' : 'destructive'} className="my-2">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        {selectedMedicine.availability === 'out-of-stock' 
                                            ? 'Out of Stock. Order not currently possible.'
                                            : selectedMedicine.availability === 'low-stock'
                                            ? 'Low stock! Order quickly.'
                                            : 'Available for immediate delivery/pickup.'
                                        }
                                    </AlertDescription>
                                </Alert>

                                <Button 
                                    className="w-full text-lg py-6 transition-all duration-300"
                                    onClick={handleOrderNow}
                                    disabled={selectedMedicine.availability === 'out-of-stock' || !isOnline}
                                >
                                    <ShoppingBag className="h-5 w-5 mr-2" />
                                    Order Now
                                </Button>
                                {!isOnline && <p className="text-red-500 text-xs mt-2 text-center">Connection required to place order.</p>}
                            </>
                        ) : (
                            <p className="text-gray-500 text-center py-8">
                                Select a medicine from the list to see order details.
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

// --- Component 2: Nearby Pharmacy Locator (Contact Section) ---
const PharmacyLocator = ({ t, isOnline }: { t: any, isOnline: boolean }) => {
    const nearbyPharmacies: NearbyPharmacy[] = [
        { id: 'p1', name: 'City Central Pharmacy', address: '123 Health St, Vengadamangalam', phone: '9876543210', distance: '1.5 km' },
        { id: 'p2', name: 'Apollo Pharmacy', address: '456 Main Rd, Chennai', phone: '9000011111', distance: '4.2 km' },
        { id: 'p3', name: 'Wellness Drug Store', address: '789 Link Ave, Tambaram', phone: '9222233333', distance: '6.8 km' },
    ];

    const handleCall = (phone: string) => {
        if (!isOnline) {
            alert('Cannot initiate call in offline mode.');
            return;
        }
        // This initiates a phone call in a real mobile browser/app
        window.open(`tel:${phone}`); 
    };

    return (
        <Card className="shadow-lg">
            <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5 text-red-600" />
                    Nearby Pharmacies
                </CardTitle>
                <CardDescription>
                    Find local pharmacies near your current location and contact them instantly.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {nearbyPharmacies.map((pharmacy) => (
                    <div key={pharmacy.id} className="p-4 border rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between transition-colors hover:bg-red-50/50">
                        <div className="mb-2 sm:mb-0">
                            <h4 className="font-medium flex items-center">{pharmacy.name} <Badge className="ml-2" variant="outline">{pharmacy.distance}</Badge></h4>
                            <p className="text-sm text-gray-600">{pharmacy.address}</p>
                            <p className="text-xs text-blue-600 mt-1 flex items-center"><Phone className='w-3 h-3 mr-1'/> {pharmacy.phone}</p>
                        </div>
                        <Button 
                            size="sm" 
                            onClick={() => handleCall(pharmacy.phone)}
                            disabled={!isOnline}
                        >
                            <Phone className="h-4 w-4 mr-2" />
                            Call Now
                        </Button>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
};


// --- Component 3: Patient Dashboard (Main Export) ---
export function PatientDashboard({ user, onLogout, language, isOnline }: PatientDashboardProps) {
  const [appointments, setAppointments] = useState<Appointment[]>([
    {
      id: '1', doctorName: 'Dr. Priya Sharma', date: '2025-12-18', time: '14:30',
      type: 'video', status: 'upcoming', symptoms: 'Fever, body ache'
    },
    {
      id: '2', doctorName: 'Dr. Rajesh Kumar', date: '2025-12-15', time: '10:00',
      type: 'audio', status: 'completed', symptoms: 'Headache'
    }
  ]);

  const [healthMetrics] = useState<HealthMetric[]>([
    { type: 'Blood Pressure', value: '120/80', date: '2025-12-15', status: 'normal' },
    { type: 'Temperature', value: '99.2°F', date: '2025-12-17', status: 'attention' },
    { type: 'Heart Rate', value: '78 bpm', date: '2025-12-17', status: 'normal' }
  ]);

  const [lastSync, setLastSync] = useState<Date>(new Date());
  const [consultationModal, setConsultationModal] = useState<{
    isOpen: boolean;
    appointment: Appointment | null;
  }>({ isOpen: false, appointment: null });

  useEffect(() => {
    if (isOnline) {
      setLastSync(new Date());
    }
  }, [isOnline]);

  const translations = {
    en: {
      dashboard: "Patient Dashboard", welcome: "Welcome back", overview: "Overview", appointments: "Appointments",
      records: "Health Records", pharmacy: "Pharmacy", symptoms: "Symptom Checker", upcoming: "Upcoming Appointment",
      recent: "Recent Health Metrics", newConsultation: "New Consultation", emergencyCall: "Emergency Call",
      viewAll: "View All", lastSync: "Last synced", offlineMode: "Offline Mode - Some features limited",
      onlineMode: "Connected - All features available"
    },
    hi: {
      dashboard: "मरीज़ डैशबोर्ड", welcome: "वापसी पर स्वागत", overview: "अवलोकन", appointments: "अपॉइंटमेंट",
      records: "स्वास्थ्य रिकॉर्ड", pharmacy: "फार्मेसी", symptoms: "लक्षण जांचकर्ता", upcoming: "आगामी अपॉइंटमेंट",
      recent: "हाल की स्वास्थ्य मेट्रिक्स", newConsultation: "नया परामर्श", emergencyCall: "आपातकालीन कॉल",
      viewAll: "सभी देखें", lastSync: "अंतिम बार सिंक", offlineMode: "ऑफलाइन मोड - कुछ सुविधाएं सीमित",
      onlineMode: "जुड़ा हुआ - सभी सुविधाएं उपलब्ध"
    },
    pa: {
      dashboard: "ਮਰੀਜ਼ ਡੈਸ਼ਬੋਰਡ", welcome: "ਵਾਪਸੀ ਤੇ ਸੁਆਗਤ", overview: "ਸੰਖੇਪ", appointments: "ਮੁਲਾਕਾਤਾਂ",
      records: "ਸਿਹਤ ਰਿਕਾਰਡ", pharmacy: "ਫਾਰਮੇਸੀ", symptoms: "ਲੱਛਣ ਜਾਂਚਕਰਤਾ", upcoming: "ਆਉਣ ਵਾਲੀ ਮੁਲਾਕਾਤ",
      recent: "ਹਾਲ ਦੇ ਸਿਹਤ ਮੈਟ੍ਰਿਕਸ", newConsultation: "ਨਵੀਂ ਸਲਾਹ", emergencyCall: "ਐਮਰਜੈਂਸੀ ਕਾਲ",
      viewAll: "ਸਭ ਦੇਖੋ", lastSync: "ਆਖਰੀ ਵਾਰ ਸਿੰਕ", offlineMode: "ਔਫਲਾਈਨ ਮੋਡ - ਕੁਝ ਸੁਵਿਧਾਵਾਂ ਸੀਮਤ",
      onlineMode: "ਜੁੜਿਆ ਹੋਇਆ - ਸਾਰੀਆਂ ਸੁਵਿਧਾਵਾਂ ਉਪਲਬਧ"
    }
  };

  const t = translations[language];

  const getAppointmentIcon = (type: string) => {
    switch (type) {
      case 'video': return Video;
      case 'audio': return Headphones;
      case 'in-person': return MapPin;
      default: return Calendar;
    }
  };

  const handleJoinConsultation = (appointment: Appointment) => {
    if (!isOnline && appointment.type !== 'in-person') {
      alert('Internet connection required for video/audio consultations');
      return;
    }
    setConsultationModal({ isOpen: true, appointment });
  };

  const handleEmergencyCall = () => {
    if (window.confirm('This will call emergency services (102). Do you want to proceed?')) {
      window.open('tel:102');
    }
  };

  const handleNewConsultation = () => {
    const appointmentsTab = document.querySelector('[value="appointments"]') as HTMLElement;
    if (appointmentsTab) {
      appointmentsTab.click();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar><AvatarFallback><User className="h-6 w-6" /></AvatarFallback></Avatar>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">{t.welcome}, {user.name}</h1>
                <p className="text-sm text-gray-600">{user.phone}</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                {isOnline ? (<Wifi className="h-4 w-4 text-green-500" />) : (<WifiOff className="h-4 w-4 text-red-500" />)}
                <div className="text-xs text-gray-500">
                  <div>{isOnline ? t.onlineMode : t.offlineMode}</div>
                  <div>{t.lastSync}: {lastSync.toLocaleTimeString()}</div>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={onLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isOnline && (
          <Alert className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {t.offlineMode}. Your data will sync when connection is restored.
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">{t.overview}</TabsTrigger>
            <TabsTrigger value="appointments">{t.appointments}</TabsTrigger>
            <TabsTrigger value="symptoms">{t.symptoms}</TabsTrigger>
            <TabsTrigger value="records">{t.records}</TabsTrigger>
            <TabsTrigger value="pharmacy">{t.pharmacy}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={handleNewConsultation}>
                <CardContent className="p-6 text-center">
                  <Video className="h-8 w-8 text-blue-600 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">{t.newConsultation}</h3>
                  <p className="text-sm text-gray-600">Video or audio consultation</p>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={handleEmergencyCall}>
                <CardContent className="p-6 text-center">
                  <Phone className="h-8 w-8 text-red-600 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">{t.emergencyCall}</h3>
                  <p className="text-sm text-gray-600">24/7 emergency support</p>
                </CardContent>
              </Card>

              <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => document.querySelector('[value="symptoms"]')?.click()}>
                <CardContent className="p-6 text-center">
                  <Activity className="h-8 w-8 text-green-600 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">{t.symptoms}</h3>
                  <p className="text-sm text-gray-600">AI-powered health guidance</p>
                </CardContent>
              </Card>
            </div>
            {/* Upcoming Appointments and Metrics sections follow here... (rest of overview content) */}
          </TabsContent>

          <TabsContent value="appointments">
            <AppointmentBooking user={user} language={language} isOnline={isOnline} appointments={appointments} setAppointments={setAppointments}/>
          </TabsContent>

          <TabsContent value="symptoms">
            <SymptomChecker user={user} language={language} isOnline={isOnline} />
          </TabsContent>

          <TabsContent value="records">
            <HealthRecords user={user} language={language} isOnline={isOnline} />
          </TabsContent>

          {/* --- PHARMACY TAB WITH SUB-TABS (Ordering and Locator) --- */}
          <TabsContent value="pharmacy">
             <Tabs defaultValue="order" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="order">🛒 Order Medicines</TabsTrigger>
                    <TabsTrigger value="nearby">📍 Nearby Pharmacies</TabsTrigger>
                </TabsList>

                <TabsContent value="order">
                    <MedicineAvailability t={t} isOnline={isOnline} />
                </TabsContent>

                <TabsContent value="nearby">
                    <PharmacyLocator t={t} isOnline={isOnline} />
                </TabsContent>
            </Tabs>
          </TabsContent>

        </Tabs>

        {/* Consultation Modal */}
        <ConsultationModal
          isOpen={consultationModal.isOpen}
          onClose={() => setConsultationModal({ isOpen: false, appointment: null })}
          appointment={consultationModal.appointment}
          user={user}
          language={language}
          isOnline={isOnline}
        />
      </main>
    </div>
  );
}