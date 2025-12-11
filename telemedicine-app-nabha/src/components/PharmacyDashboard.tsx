import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Input } from './ui/input'; 
import { Avatar, AvatarFallback } from './ui/avatar';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { 
    Building2, 
    Package, 
    Search,
    Plus,
    Edit,
    AlertTriangle,
    CheckCircle,
    Clock,
    LogOut,
    Truck, // Added Truck for dispatch/delivery
    DollarSign,
    TrendingUp 
} from 'lucide-react';

// --- INTERFACES ---
interface User {
    id: string;
    name: string;
    role: 'patient' | 'doctor' | 'pharmacy';
    phone: string;
    language: 'en' | 'hi' | 'pa';
}

interface PharmacyDashboardProps {
    user: User;
    onLogout: () => void;
    language: 'en' | 'hi' | 'pa';
    isOnline: boolean;
}

interface Medicine {
    id: string;
    name: string;
    genericName: string;
    category: string;
    stock: number;
    minStock: number;
    price: number;
    expiryDate: string; // YYYY-MM-DD format
    batchNumber: string;
    manufacturer: string;
    status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'expired';
}

interface Order {
    id: string;
    customerName: string;
    customerPhone: string;
    items: { medicine: string; quantity: number; price: number }[];
    total: number;
    // Added 'ready_for_pickup' to align with the 'ready' translation
    status: 'pending' | 'confirmed' | 'ready_for_pickup' | 'delivered'; 
    orderDate: string;
    deliveryAddress?: string;
}

// --- HELPER FUNCTION: Calculate Medicine Status ---
const calculateStatus = (stock: number, minStock: number, expiryDate: string): Medicine['status'] => {
    // Check Expiry: Simple check if expiry date is in the past (YYYY-MM-DD comparison)
    const today = new Date().toISOString().split('T')[0];
    if (expiryDate < today) return 'expired';

    if (stock === 0) return 'out-of-stock';
    if (stock < minStock) return 'low-stock';
    
    return 'in-stock';
};

// --- FORM COMPONENTS ---

// 1. Add Medicine Form
const AddMedicineForm = ({ onAdd, onCancel, t }: { onAdd: (newMedicine: Omit<Medicine, 'id' | 'status'>) => void, onCancel: () => void, t: any }) => {
    const [name, setName] = useState('');
    const [genericName, setGenericName] = useState('');
    const [category, setCategory] = useState('Pain Relief');
    const [stock, setStock] = useState(1);
    const [minStock, setMinStock] = useState(10);
    const [price, setPrice] = useState(0.01);
    const [expiryDate, setExpiryDate] = useState('2030-01-01');
    const [batchNumber, setBatchNumber] = useState('');
    const [manufacturer, setManufacturer] = useState('');
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (!name || !genericName || stock <= 0 || price <= 0 || !expiryDate) {
            alert("Please fill in valid name, generic name, stock, price, and expiry date.");
            return;
        }

        const newMedicine: Omit<Medicine, 'id' | 'status'> = {
            name,
            genericName,
            category, 
            stock: Number(stock),
            minStock: Number(minStock), 
            price: Number(price),
            expiryDate, 
            batchNumber: batchNumber || ('NEW-' + Date.now().toString().slice(-6)), 
            manufacturer: manufacturer || 'Unknown', 
        };

        onAdd(newMedicine);
    };

    return (
        <div className="p-4 border border-blue-200 rounded-lg shadow-md bg-blue-50 space-y-4">
            <h3 className="text-lg font-semibold text-blue-800">{t.addMedicine}</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input label={`${t.medicineName} *`} placeholder={`${t.medicineName} *`} value={name} onChange={(e) => setName(e.target.value)} required />
                <Input label="Generic Name *" placeholder="Generic Name *" value={genericName} onChange={(e) => setGenericName(e.target.value)} required />
                <Input label="Category" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
                
                <Input label={`${t.stock} *`} placeholder={`${t.stock} *`} type="number" value={stock} onChange={(e) => setStock(Number(e.target.value))} required min="1" />
                <Input label="Min Stock Level" placeholder="Min Stock Level" type="number" value={minStock} onChange={(e) => setMinStock(Number(e.target.value))} required min="0" />
                <Input label={`${t.price} (₹) *`} placeholder={`${t.price} (₹) *`} type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} required step="0.01" min="0.01" />
                
                <Input label="Batch Number" placeholder="Batch Number" value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} />
                <Input label="Manufacturer" placeholder="Manufacturer" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} />
                <div className="flex flex-col space-y-1">
                    <label className="text-sm font-medium text-gray-700">Expiry Date *</label>
                    <Input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} required />
                </div>

                <div className="col-span-1 md:col-span-3 flex justify-end space-x-2 pt-2">
                    <Button type="button" variant="outline" onClick={onCancel}>
                        Cancel
                    </Button>
                    <Button type="submit">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Item
                    </Button>
                </div>
            </form>
        </div>
    );
};

// 2. Edit Stock Form
const EditStockForm = ({ medicine, onSave, onCancel, t }: { medicine: Medicine, onSave: (id: string, newStock: number, newMinStock: number) => void, onCancel: () => void, t: any }) => {
    const [newStock, setNewStock] = useState(medicine.stock);
    const [newMinStock, setNewMinStock] = useState(medicine.minStock); 

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(medicine.id, Number(newStock), Number(newMinStock));
    };

    return (
        <div className="p-4 border border-green-200 rounded-lg shadow-md bg-green-50 space-y-4">
            <h3 className="text-lg font-semibold text-green-800">Update Stock for: {medicine.name}</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
                <Input 
                    label={`${t.stock} (Current: ${medicine.stock})`}
                    type="number" 
                    value={newStock} 
                    onChange={(e) => setNewStock(Number(e.target.value))} 
                    required 
                    min="0" 
                    placeholder={t.stock}
                />
                <Input 
                    label={`Minimum Stock (Current: ${medicine.minStock})`}
                    type="number" 
                    value={newMinStock} 
                    onChange={(e) => setNewMinStock(Number(e.target.value))} 
                    required 
                    min="0" 
                    placeholder="Min Stock Level"
                />

                <div className="col-span-2 flex justify-end space-x-2 pt-2">
                    <Button type="button" variant="outline" onClick={onCancel}>
                        Cancel
                    </Button>
                    <Button type="submit">
                        <Edit className="h-4 w-4 mr-2" />
                        Save Stock
                    </Button>
                </div>
            </form>
        </div>
    );
};

// 3. Edit Details Form
const EditDetailsForm = ({ medicine, onSave, onCancel, t }: { medicine: Medicine, onSave: (updatedMedicine: Medicine) => void, onCancel: () => void, t: any }) => {
    const [name, setName] = useState(medicine.name);
    const [genericName, setGenericName] = useState(medicine.genericName);
    const [category, setCategory] = useState(medicine.category);
    const [price, setPrice] = useState(medicine.price);
    const [expiryDate, setExpiryDate] = useState(medicine.expiryDate);
    const [batchNumber, setBatchNumber] = useState(medicine.batchNumber);
    const [manufacturer, setManufacturer] = useState(medicine.manufacturer);
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        const updatedMedicine: Medicine = {
            ...medicine,
            name,
            genericName,
            category,
            price: Number(price),
            expiryDate,
            batchNumber,
            manufacturer
        };

        onSave(updatedMedicine);
    };

    return (
        <div className="p-4 border border-purple-200 rounded-lg shadow-md bg-purple-50 space-y-4">
            <h3 className="text-lg font-semibold text-purple-800">Edit Details for: {medicine.name}</h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
                <Input label={`${t.medicineName} *`} placeholder={`${t.medicineName} *`} value={name} onChange={(e) => setName(e.target.value)} required />
                <Input label="Generic Name *" placeholder="Generic Name *" value={genericName} onChange={(e) => setGenericName(e.target.value)} required />
                
                <Input label="Category" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} />
                <Input label={`${t.price} (₹) *`} placeholder={`${t.price} (₹) *`} type="number" value={price} onChange={(e) => setPrice(Number(e.target.value))} required step="0.01" min="0.01" />

                <Input label="Batch Number" placeholder="Batch Number" value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} />
                <Input label="Manufacturer" placeholder="Manufacturer" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} />

                <div className="flex flex-col space-y-1 col-span-2">
                    <label className="text-sm font-medium text-gray-700">Expiry Date *</label>
                    <Input type="date" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} required />
                </div>

                <div className="col-span-2 flex justify-end space-x-2 pt-2">
                    <Button type="button" variant="outline" onClick={onCancel}>
                        Cancel
                    </Button>
                    <Button type="submit">
                        <Edit className="h-4 w-4 mr-2" />
                        Save Details
                    </Button>
                </div>
            </form>
        </div>
    );
};

// --- MAIN COMPONENT ---
export function PharmacyDashboard({ user, onLogout, language, isOnline }: PharmacyDashboardProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [isAddingMedicine, setIsAddingMedicine] = useState(false);
    const [editingStockId, setEditingStockId] = useState<string | null>(null); 
    const [editingDetailsId, setEditingDetailsId] = useState<string | null>(null); 
    
    // Initial State for Medicines
    const [medicinesList, setMedicinesList] = useState<Medicine[]>([
        {
            id: '1',
            name: 'Paracetamol 500mg',
            genericName: 'Acetaminophen',
            category: 'Pain Relief',
            stock: 150,
            minStock: 50,
            price: 15,
            expiryDate: '2025-12-31',
            batchNumber: 'PCM001',
            manufacturer: 'Cipla',
            status: 'in-stock' // Initial status, recalculated in useEffect
        },
        {
            id: '2',
            name: 'Amoxicillin 250mg',
            genericName: 'Amoxicillin',
            category: 'Antibiotic',
            stock: 25,
            minStock: 30,
            price: 45,
            expiryDate: '2025-06-30',
            batchNumber: 'AMX002',
            manufacturer: 'Sun Pharma',
            status: 'low-stock' // Initial status, recalculated in useEffect
        },
        {
            id: '3',
            name: 'Expired Test Drug',
            genericName: 'Test Expire',
            category: 'Test',
            stock: 5,
            minStock: 1,
            price: 10,
            expiryDate: '2020-01-01', // Expired data
            batchNumber: 'EXP004',
            manufacturer: 'Dummy Co',
            status: 'expired' // Initial status, recalculated in useEffect
        }
    ]);

    // Initial State for Orders
    const [orders, setOrders] = useState<Order[]>([
        {
            id: '1',
            customerName: 'Amar Singh',
            customerPhone: '+91-98765-43210',
            items: [
                { medicine: 'Paracetamol 500mg', quantity: 2, price: 30 },
                { medicine: 'Cough Syrup', quantity: 1, price: 85 }
            ],
            total: 115,
            status: 'pending',
            orderDate: '2024-12-17T14:30:00',
            deliveryAddress: 'Village Ghanaur, Nabha'
        },
        {
            id: '2',
            customerName: 'Simran Kaur',
            customerPhone: '+91-98765-43211',
            items: [
                { medicine: 'Vitamin D3', quantity: 1, price: 120 }
            ],
            total: 120,
            status: 'ready_for_pickup', // Changed 'ready' to 'ready_for_pickup' to match type
            orderDate: '2024-12-17T13:15:00'
        }
    ]);

    // Recalculate status on initial load (in a real app, this would happen in backend or on save)
    useEffect(() => {
        setMedicinesList(prev => prev.map(med => {
            const newStatus = calculateStatus(med.stock, med.minStock, med.expiryDate);
            return { ...med, status: newStatus };
        }));
    }, []); 

    // --- INVENTORY HANDLERS ---
    const addMedicineItem = (newMedicineData: Omit<Medicine, 'id' | 'status'>) => {
        const newStatus = calculateStatus(newMedicineData.stock, newMedicineData.minStock, newMedicineData.expiryDate);

        const newMedicine: Medicine = {
            ...newMedicineData,
            id: (Math.max(0, ...medicinesList.map(m => Number(m.id))) + 1).toString(), 
            status: newStatus,
        };

        setMedicinesList(prev => [...prev, newMedicine]);
        setIsAddingMedicine(false);
    };

    const updateStock = (id: string, newStock: number, newMinStock: number) => {
        setMedicinesList(prev => prev.map(med => {
            if (med.id === id) {
                const newStatus = calculateStatus(newStock, newMinStock, med.expiryDate);
                return { ...med, stock: newStock, minStock: newMinStock, status: newStatus };
            }
            return med;
        }));
        setEditingStockId(null);
    };

    const editDetails = (updatedMedicine: Medicine) => {
        setMedicinesList(prev => prev.map(med => {
            if (med.id === updatedMedicine.id) {
                const newStatus = calculateStatus(updatedMedicine.stock, updatedMedicine.minStock, updatedMedicine.expiryDate);
                return { ...updatedMedicine, status: newStatus };
            }
            return med;
        }));
        setEditingDetailsId(null);
    };

    // --- ORDER HANDLER ---
    const updateOrderStatus = (orderId: string, newStatus: Order['status']) => {
        setOrders(prev => prev.map(order => 
            order.id === orderId ? { ...order, status: newStatus } : order
        ));
    };

    // --- TRANSLATIONS (KEPT ORIGINAL) ---
    const translations = {
        en: {
            dashboard: "Pharmacy Dashboard",
            welcome: "Welcome",
            inventory: "Inventory Management",
            orders: "Orders",
            sales: "Sales & Reports",
            settings: "Settings",
            totalMedicines: "Total Medicines",
            lowStock: "Low Stock Items",
            pendingOrders: "Pending Orders",
            todaySales: "Today's Sales",
            searchMedicine: "Search medicines...",
            addMedicine: "Add Medicine",
            updateStock: "Update Stock",
            medicineName: "Medicine Name",
            stock: "Stock",
            price: "Price",
            status: "Status",
            actions: "Actions",
            inStock: "In Stock",
            lowStockText: "Low Stock",
            outOfStock: "Out of Stock",
            expired: "Expired",
            orderNumber: "Order #",
            customer: "Customer",
            items: "Items",
            total: "Total",
            pending: "Pending",
            confirmed: "Confirmed",
            ready: "Ready for Pickup", // Used for 'ready_for_pickup' status
            delivered: "Delivered",
            confirm: "Confirm",
            prepare: "Mark Prepared",
            dispatch: "Dispatch", 
            markDelivered: "Mark Delivered",
            view: "View",
            offlineMode: "Offline Mode - Limited functionality",
            editDetails: "Edit Details"
        },
        hi: {
            dashboard: "फार्मेसी डैशबोर्ड",
            welcome: "स्वागत",
            inventory: "इन्वेंटरी प्रबंधन",
            orders: "आर्डर",
            sales: "बिक्री और रिपोर्ट",
            settings: "सेटिंग्स",
            totalMedicines: "कुल दवाएं",
            lowStock: "कम स्टॉक आइटम",
            pendingOrders: "लंबित आर्डर",
            todaySales: "आज की बिक्री",
            searchMedicine: "दवाएं खोजें...",
            addMedicine: "दवा जोड़ें",
            updateStock: "स्टॉक अपडेट करें",
            medicineName: "दवा का नाम",
            stock: "स्टॉक",
            price: "कीमत",
            status: "स्थिति",
            actions: "कार्य",
            inStock: "स्टॉक में",
            lowStockText: "कम स्टॉक",
            outOfStock: "स्टॉक नहीं",
            expired: "समाप्त",
            orderNumber: "आर्डर #",
            customer: "ग्राहक",
            items: "आइटम",
            total: "कुल",
            pending: "लंबित",
            confirmed: "पुष्ट",
            ready: "पिकअप के लिए तैयार",
            delivered: "वितरित",
            confirm: "पुष्टि करें",
            prepare: "तैयार चिह्नित करें",
            dispatch: "भेजें",
            markDelivered: "वितरित के रूप में चिह्नित करें",
            view: "देखें",
            offlineMode: "ऑफलाइन मोड - सीमित कार्यक्षमता",
            editDetails: "विवरण संपादित करें"
        },
        pa: {
            dashboard: "ਫਾਰਮੇਸੀ ਡੈਸ਼ਬੋਰਡ",
            welcome: "ਸੁਆਗਤ",
            inventory: "ਇਨਵੇਂਟਰੀ ਪ੍ਰਬੰਧਨ",
            orders: "ਆਰਡਰ",
            sales: "ਵਿਕਰੀ ਅਤੇ ਰਿਪੋਰਟਾਂ",
            settings: "ਸੈਟਿੰਗਜ਼",
            totalMedicines: "ਕੁੱਲ ਦਵਾਈਆਂ",
            lowStock: "ਘੱਟ ਸਟਾਕ ਆਈਟਮ",
            pendingOrders: "ਲੰਬਿਤ ਆਰਡਰ",
            todaySales: "ਅੱਜ ਦੀ ਵਿਕਰੀ",
            searchMedicine: "ਦਵਾਈਆਂ ਖੋਜੋ...",
            addMedicine: "ਦਵਾਈ ਸ਼ਾਮਲ ਕਰੋ",
            updateStock: "ਸਟਾਕ ਅੱਪਡੇਟ ਕਰੋ",
            medicineName: "ਦਵਾਈ ਦਾ ਨਾਮ",
            stock: "ਸਟਾਕ",
            price: "ਕੀਮਤ",
            status: "ਸਥਿਤੀ",
            actions: "ਕਾਰਵਾਈਆਂ",
            inStock: "ਸਟਾਕ ਵਿੱਚ",
            lowStockText: "ਘੱਟ ਸਟਾਕ",
            outOfStock: "ਸਟਾਕ ਨਹੀਂ",
            expired: "ਸਮਾਪਤ",
            orderNumber: "ਆਰਡਰ #",
            customer: "ਗਾਹਕ",
            items: "ਆਈਟਮ",
            total: "ਕੁੱਲ",
            pending: "ਲੰਬਿਤ",
            confirmed: "ਪੁਸ਼ਟੀ",
            ready: "ਪਿਕਅੱਪ ਲਈ ਤਿਆਰ",
            delivered: "ਡਿਲੀਵਰ",
            confirm: "ਪੁਸ਼ਟੀ ਕਰੋ",
            prepare: "ਤਿਆਰ ਮਾਰਕ ਕਰੋ",
            dispatch: "ਭੇਜੋ",
            markDelivered: "ਡਿਲੀਵਰ ਦੇ ਰੂਪ ਵਿੱਚ ਮਾਰਕ ਕਰੋ",
            view: "ਦੇਖੋ",
            offlineMode: "ਔਫਲਾਈਨ ਮੋਡ - ਸੀਮਤ ਕਾਰਜਕੁਸ਼ਲਤਾ",
            editDetails: "ਵੇਰਵੇ ਸੰਪਾਦਿਤ ਕਰੋ"
        }
    };

    const t = translations[language];

    // --- UI HELPER FUNCTIONS ---
    const getStatusColor = (status: string) => {
        switch (status) {
            case 'in-stock': return 'bg-green-100 text-green-800 border-green-200';
            case 'low-stock': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            case 'out-of-stock': return 'bg-red-100 text-red-800 border-red-200';
            case 'expired': return 'bg-gray-100 text-gray-800 border-gray-200';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getOrderStatusColor = (status: Order['status']) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'confirmed': return 'bg-blue-100 text-blue-800';
            case 'ready_for_pickup': return 'bg-green-100 text-green-800';
            case 'delivered': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'in-stock': return t.inStock;
            case 'low-stock': return t.lowStockText; 
            case 'out-of-stock': return t.outOfStock;
            case 'expired': return t.expired;
            case 'pending': return t.pending;
            case 'confirmed': return t.confirmed;
            case 'ready_for_pickup': return t.ready;
            case 'delivered': return t.delivered;
            default: return status;
        }
    };

    // --- CALCULATED VALUES ---
    const filteredMedicines = medicinesList.filter(medicine =>
        medicine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        medicine.genericName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        medicine.batchNumber.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    const lowStockCount = medicinesList.filter(m => m.status === 'low-stock' || m.status === 'out-of-stock').length;
    const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;

    const currentEditingStockMedicine = medicinesList.find(m => m.id === editingStockId);
    const currentEditingDetailsMedicine = medicinesList.find(m => m.id === editingDetailsId);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <Avatar className="h-10 w-10">
                                <AvatarFallback>
                                    <Building2 className="h-6 w-6" />
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <h1 className="text-xl font-semibold text-gray-900">
                                    {t.welcome}, {user.name}
                                </h1>
                                <p className="text-sm text-gray-600">Main Market, Nabha • {user.phone}</p>
                            </div>
                        </div>
                        
                        <div className="flex items-center space-x-4">
                            <div className="text-right text-sm">
                                <div className="text-gray-600">Today: {new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}</div>
                                <div className="text-gray-500">{orders.filter(o => o.status === 'delivered').length} orders delivered</div>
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
                {/* Offline Alert */}
                {!isOnline && (
                    <Alert className="mb-6">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                            {t.offlineMode}. Orders and stock updates will sync when connection is restored.
                        </AlertDescription>
                    </Alert>
                )}

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <Card className="hover:shadow-lg transition-shadow">
                        <CardContent className="p-6 text-center">
                            <Package className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-gray-900">{medicinesList.length}</div>
                            <div className="text-sm text-gray-600">{t.totalMedicines}</div>
                        </CardContent>
                    </Card>
                    
                    <Card className="hover:shadow-lg transition-shadow bg-yellow-50">
                        <CardContent className="p-6 text-center">
                            <AlertTriangle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-gray-900">
                                {lowStockCount}
                            </div>
                            <div className="text-sm text-gray-600">{t.lowStock}</div>
                        </CardContent>
                    </Card>
                    
                    <Card className="hover:shadow-lg transition-shadow bg-purple-50">
                        <CardContent className="p-6 text-center">
                            <Clock className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-gray-900">
                                {pendingOrdersCount}
                            </div>
                            <div className="text-sm text-gray-600">{t.pendingOrders}</div>
                        </CardContent>
                    </Card>
                    
                    <Card className="hover:shadow-lg transition-shadow">
                        <CardContent className="p-6 text-center">
                            <DollarSign className="h-8 w-8 text-green-600 mx-auto mb-2" />
                            <div className="text-2xl font-bold text-gray-900">₹2,450</div>
                            <div className="text-sm text-gray-600">{t.todaySales}</div>
                        </CardContent>
                    </Card>
                </div>

                <Tabs defaultValue="inventory" className="space-y-6">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="inventory">{t.inventory}</TabsTrigger>
                        <TabsTrigger value="orders">{t.orders}</TabsTrigger>
                        <TabsTrigger value="sales">{t.sales}</TabsTrigger>
                        <TabsTrigger value="settings">{t.settings}</TabsTrigger>
                    </TabsList>

                    {/* --- INVENTORY TAB CONTENT --- */}
                    <TabsContent value="inventory" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                    <span>{t.inventory}</span>
                                    <Button onClick={() => { setIsAddingMedicine(true); setEditingStockId(null); setEditingDetailsId(null); }} 
                                            disabled={isAddingMedicine || !!editingStockId || !!editingDetailsId}>
                                        <Plus className="h-4 w-4 mr-2" />
                                        {t.addMedicine}
                                    </Button>
                                </CardTitle>
                                <CardDescription>
                                    Total items: {medicinesList.length}. Low/Out of Stock: <span className="text-red-600 font-semibold">{lowStockCount}</span>
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                
                                {/* Render Forms Conditionally */}
                                {(isAddingMedicine && (
                                    <div className="mb-6">
                                        <AddMedicineForm 
                                            onAdd={addMedicineItem} 
                                            onCancel={() => setIsAddingMedicine(false)} 
                                            t={t}
                                        />
                                    </div>
                                )) || (currentEditingStockMedicine && (
                                    <div className="mb-6">
                                        <EditStockForm
                                            medicine={currentEditingStockMedicine}
                                            onSave={updateStock}
                                            onCancel={() => setEditingStockId(null)}
                                            t={t}
                                        />
                                    </div>
                                )) || (currentEditingDetailsMedicine && (
                                    <div className="mb-6">
                                        <EditDetailsForm
                                            medicine={currentEditingDetailsMedicine}
                                            onSave={editDetails}
                                            onCancel={() => setEditingDetailsId(null)}
                                            t={t}
                                        />
                                    </div>
                                ))}
                                
                                {/* Search Bar */}
                                <div className="mb-6">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <Input
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder={t.searchMedicine}
                                            className="pl-10"
                                            disabled={isAddingMedicine || !!editingStockId || !!editingDetailsId}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {/* Inventory List Header */}
                                    <div className="hidden md:grid grid-cols-6 text-sm font-semibold text-gray-500 border-b pb-2">
                                        <span className="col-span-2">{t.medicineName}</span>
                                        <span>{t.price}</span>
                                        <span>{t.stock} (Min)</span>
                                        <span>{t.status}</span>
                                        <span>{t.actions}</span>
                                    </div>

                                    {/* Inventory List Items */}
                                    {filteredMedicines.map((medicine) => (
                                        <div key={medicine.id} className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
                                            <div className="grid grid-cols-1 md:grid-cols-6 gap-3 md:gap-4 items-center">
                                                {/* Medicine Info */}
                                                <div className="col-span-1 md:col-span-2">
                                                    <h4 className="font-semibold text-base text-gray-900">{medicine.name}</h4>
                                                    <p className="text-sm text-gray-600 truncate">{medicine.genericName} • {medicine.category}</p>
                                                    <p className="text-xs text-gray-500">
                                                        Batch: {medicine.batchNumber} | Exp: {medicine.expiryDate}
                                                    </p>
                                                </div>
                                                
                                                {/* Price */}
                                                <span className="font-medium">₹{medicine.price.toFixed(2)}</span>
                                                
                                                {/* Stock */}
                                                <span>
                                                    <span className="font-bold">{medicine.stock}</span> ({medicine.minStock})
                                                </span>

                                                {/* Status Badge */}
                                                <div>
                                                    <Badge className={`${getStatusColor(medicine.status)} border`}>
                                                        {getStatusText(medicine.status)}
                                                    </Badge>
                                                </div>

                                                {/* Actions */}
                                                <div className="col-span-1 flex space-x-2 mt-2 md:mt-0">
                                                    {/* UPDATE STOCKS BUTTON */}
                                                    <Button 
                                                        variant="default" 
                                                        size="icon" 
                                                        onClick={() => {
                                                            setEditingStockId(medicine.id); 
                                                            setIsAddingMedicine(false); 
                                                            setEditingDetailsId(null);
                                                        }}
                                                        disabled={!!editingDetailsId || editingStockId === medicine.id} 
                                                        title={t.updateStock}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    
                                                    {/* EDIT DETAILS BUTTON */}
                                                    <Button 
                                                        variant="outline" 
                                                        size="icon" 
                                                        onClick={() => {
                                                            setEditingDetailsId(medicine.id); 
                                                            setIsAddingMedicine(false); 
                                                            setEditingStockId(null);
                                                        }}
                                                        disabled={!!editingStockId || editingDetailsId === medicine.id} 
                                                        title={t.editDetails}
                                                    >
                                                        <Package className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </div>

                                            {/* Warning Alert */}
                                            {(medicine.status === 'low-stock' || medicine.status === 'expired') && (
                                                <Alert variant="destructive" className="mt-3">
                                                    <AlertTriangle className="h-4 w-4" />
                                                    <AlertTitle>Inventory Warning</AlertTitle>
                                                    <AlertDescription>
                                                        {medicine.status === 'expired' 
                                                            ? `This item is EXPIRED! Expiry Date: ${medicine.expiryDate}. Remove from shelf.` 
                                                            : `Stock is critically low (${medicine.stock} units). Order more, minimum is ${medicine.minStock}.`}
                                                    </AlertDescription>
                                                </Alert>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* --- ORDERS TAB CONTENT --- */}
                    <TabsContent value="orders" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t.orders}</CardTitle>
                                <CardDescription>
                                    Manage incoming medicine orders. Total pending: <span className="text-orange-600 font-semibold">{pendingOrdersCount}</span>
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {orders.map((order) => (
                                        <div key={order.id} className="border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex justify-between items-start mb-2">
                                                <div className="space-y-1">
                                                    <h4 className="font-semibold text-lg">
                                                        {t.orderNumber} {order.id}
                                                        <Badge className={`ml-3 text-xs ${getOrderStatusColor(order.status)}`}>
                                                            {getStatusText(order.status)}
                                                        </Badge>
                                                    </h4>
                                                    <p className="text-sm text-gray-600">
                                                        {t.customer}: {order.customerName} ({order.customerPhone})
                                                    </p>
                                                    {order.deliveryAddress && (
                                                        <p className="text-xs text-gray-500">
                                                            <Truck className="h-3 w-3 inline mr-1" />
                                                            Delivery Address: {order.deliveryAddress}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-2xl font-bold text-gray-900">₹{order.total.toFixed(2)}</p>
                                                    <p className="text-xs text-gray-500">
                                                        {new Date(order.orderDate).toLocaleDateString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                                    </p>
                                                </div>
                                            </div>

                                            <ul className="list-disc list-inside text-sm text-gray-700 mb-4 ml-4 border-t pt-2">
                                                {order.items.map((item, index) => (
                                                    <li key={index}>
                                                        {item.medicine} x {item.quantity} (₹{item.price.toFixed(2)})
                                                    </li>
                                                ))}
                                            </ul>

                                            <div className="flex space-x-2">
                                                {order.status === 'pending' && (
                                                    // 🛑 FIX for "Expected '</', got 'size'" (removed extra surrounding {})
                                                    <Button size="sm" className="flex-1" onClick={() => updateOrderStatus(order.id, 'confirmed')}>
                                                        <CheckCircle className="h-4 w-4 mr-2" />
                                                        {t.confirm}
                                                    </Button>
                                                )}

                                                {order.status === 'confirmed' && (
                                                    <Button size="sm" className="flex-1" onClick={() => updateOrderStatus(order.id, 'ready_for_pickup')}>
                                                        <Truck className="h-4 w-4 mr-2" />
                                                        {order.deliveryAddress ? t.dispatch : t.prepare}
                                                    </Button>
                                                )}

                                                {order.status === 'ready_for_pickup' && (
                                                    <Button size="sm" variant="success" className="flex-1" onClick={() => updateOrderStatus(order.id, 'delivered')}>
                                                        <CheckCircle className="h-4 w-4 mr-2" />
                                                        {t.markDelivered}
                                                    </Button>
                                                )}

                                                {(order.status === 'confirmed' || order.status === 'pending') && (
                                                    <Button size="sm" variant="outline">
                                                        {t.view}
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* --- SALES TAB CONTENT --- */}
                    <TabsContent value="sales" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t.sales}</CardTitle>
                                <CardDescription>Key performance indicators for your pharmacy.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <Card className="p-4 bg-green-50">
                                        <div className="flex items-center justify-between">
                                            <TrendingUp className="h-6 w-6 text-green-600" />
                                            <div className="text-lg font-bold">₹15,450.00</div>
                                        </div>
                                        <p className="text-sm text-gray-600">Monthly Revenue</p>
                                    </Card>
                                    <Card className="p-4 bg-blue-50">
                                        <div className="flex items-center justify-between">
                                            <DollarSign className="h-6 w-6 text-blue-600" />
                                            <div className="text-lg font-bold">256</div>
                                        </div>
                                        <p className="text-sm text-gray-600">Total Orders</p>
                                    </Card>
                                    <Card className="p-4 bg-yellow-50">
                                        <div className="flex items-center justify-between">
                                            <Package className="h-6 w-6 text-yellow-600" />
                                            <div className="text-lg font-bold">₹60.35</div>
                                        </div>
                                        <p className="text-sm text-gray-600">Avg. Order Value</p>
                                    </Card>
                                </div>
                                <p className="mt-6 text-sm text-gray-500">Detailed sales reports and charts will be displayed here.</p>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    {/* --- SETTINGS TAB CONTENT --- */}
                    <TabsContent value="settings" className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>{t.settings}</CardTitle>
                                <CardDescription>Manage your pharmacy profile and system preferences.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <h3 className="font-semibold text-lg">Profile Information</h3>
                                <p className="text-gray-700">Name: {user.name}</p>
                                <p className="text-gray-700">Role: {user.role}</p>
                                <p className="text-gray-700">Language: {language.toUpperCase()}</p>
                                
                                <h3 className="font-semibold text-lg mt-6">System Status</h3>
                                <p className={`text-sm font-medium ${isOnline ? 'text-green-600' : 'text-red-600'}`}>
                                    Connection: {isOnline ? 'Online' : 'Offline'}
                                </p>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </main>
        </div>
    );
}