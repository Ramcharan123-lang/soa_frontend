import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Car, Calendar, RefreshCw, Plus, Wrench, RotateCcw, 
  TrendingUp, LogOut, Search, Filter, Edit3, Trash2, CheckCircle, 
  ShieldAlert, User, Users, UserPlus, Mail, Phone, ShieldCheck, MapPin, DollarSign, X, 
  Clock, AlertTriangle, Eye, ArrowRight, Shield, FileText, Image as ImageIcon
} from 'lucide-react';
import VehicleImage from './VehicleImage';
import AdminVehiclesTab from './admin/AdminVehiclesTab';
import AdminCustomersTab from './admin/AdminCustomersTab';
import AdminBookingsTab from './admin/AdminBookingsTab';
import AdminProfileTab from './admin/AdminProfileTab';
import AdminCustomerModal from './admin/AdminCustomerModal';
import AdminBookingDetailsModal from './admin/AdminBookingDetailsModal';

const formatCurrency = (val) => {
  if (val === null || val === undefined) return '₹0';
  let num = typeof val === 'object' ? (val.amount !== undefined ? val.amount : (val.total !== undefined ? val.total : 0)) : val;
  if (typeof num === 'string') num = parseFloat(num);
  if (isNaN(num)) return '₹0';
  const hasDecimals = num % 1 !== 0;
  return '₹' + num.toLocaleString('en-IN', { minimumFractionDigits: hasDecimals ? 2 : 0, maximumFractionDigits: 2 });
};

export default function AdminDashboard({ currentUser, vehicles = [], onRefreshVehicles, onReturnBooking, onLogout, onUpdateUser }) {
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'vehicles', 'availability', 'customers', 'bookings', 'returns', 'maintenance', 'reports', 'profile'
  
  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedVehicleForState, setSelectedVehicleForState] = useState(null);
  const [selectedVehicleForRateEdit, setSelectedVehicleForRateEdit] = useState(null);
  const [selectedBookingForDetailsModal, setSelectedBookingForDetailsModal] = useState(null);
  const [selectedBookingForReturnInline, setSelectedBookingForReturnInline] = useState(null);

  // Return modal form state
  const [returnOdometer, setReturnOdometer] = useState('');
  const [returnNotes, setReturnNotes] = useState('');
  const [returnDamageFee, setReturnDamageFee] = useState('0');
  const [isProcessingReturn, setIsProcessingReturn] = useState(false);

  // Rate edit modal state
  const [newDailyRateInput, setNewDailyRateInput] = useState('');
  const [rateModalError, setRateModalError] = useState(null);

  // Dynamic backend data state (Requirement 4 & 5)
  const [earningsData, setEarningsData] = useState(null);
  const [fleetBookings, setFleetBookings] = useState([]);
  const [registeredCustomers, setRegisteredCustomers] = useState([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);

  // Customer account modal state
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustEmail, setNewCustEmail] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustPassword, setNewCustPassword] = useState('');
  const [custModalLoading, setCustModalLoading] = useState(false);
  const [custModalError, setCustModalError] = useState(null);

  // Add vehicle form state
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('2024');
  const [licensePlate, setLicensePlate] = useState('');
  const [category, setCategory] = useState('SUV');
  const [fuelType, setFuelType] = useState('Diesel');
  const [dailyRate, setDailyRate] = useState('3500');
  const [status, setStatus] = useState('Available');
  const [location, setLocation] = useState('Mumbai Central Hub');
  const [seats, setSeats] = useState('5');
  const [transmission, setTransmission] = useState('Automatic');
  const [description, setDescription] = useState('');
  const [addImageFile, setAddImageFile] = useState(null);
  const [addImagePreview, setAddImagePreview] = useState(null);
  const [addImageValidationError, setAddImageValidationError] = useState(null);
  const addFileInputRef = React.useRef(null);

  // Edit vehicle modal state
  const [editingVehicle, setEditingVehicle] = useState(null);
  const [editMake, setEditMake] = useState('');
  const [editModel, setEditModel] = useState('');
  const [editYear, setEditYear] = useState('2024');
  const [editLicensePlate, setEditLicensePlate] = useState('');
  const [editCategory, setEditCategory] = useState('SUV');
  const [editFuelType, setEditFuelType] = useState('Diesel');
  const [editDailyRate, setEditDailyRate] = useState('3500');
  const [editStatus, setEditStatus] = useState('Available');
  const [editLocation, setEditLocation] = useState('Mumbai Central Hub');
  const [editSeats, setEditSeats] = useState('');
  const [editTransmission, setEditTransmission] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState(null);
  const [editRemoveImage, setEditRemoveImage] = useState(false);
  const [editImageValidationError, setEditImageValidationError] = useState(null);
  const editFileInputRef = React.useRef(null);

  // State machine transition state
  const [targetStatus, setTargetStatus] = useState('IN_MAINTENANCE');
  const [reason, setReason] = useState('');

  // Search & Filter controls
  const [vehicleSearch, setVehicleSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [bookingStatusFilter, setBookingStatusFilter] = useState('ALL');
  const [bookingSearch, setBookingSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [availabilityDate, setAvailabilityDate] = useState(new Date().toISOString().split('T')[0]);

  // UI Toast / Alert states
  const [statusMsg, setStatusMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  // Profile state for "My Profile" tab (Requirement 3)
  const [profileName, setProfileName] = useState(currentUser?.name || `${currentUser?.firstName || ''} ${currentUser?.lastName || ''}`.trim() || 'Owner');
  const [profileEmail, setProfileEmail] = useState(currentUser?.email || 'owner12@gmail.com');
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone || currentUser?.phoneNumber || '');
  const [profileBusinessName, setProfileBusinessName] = useState(currentUser?.businessName || currentUser?.companyName || '');
  const [profileGstin, setProfileGstin] = useState(currentUser?.gstin || '');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileStatusMsg, setProfileStatusMsg] = useState(null);
  const [profileErrorMsg, setProfileErrorMsg] = useState(null);

  // Change Password state
  const [profileCurrentPassword, setProfileCurrentPassword] = useState('');
  const [profileNewPassword, setProfileNewPassword] = useState('');
  const [profileConfirmPassword, setProfileConfirmPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordStatusMsg, setPasswordStatusMsg] = useState(null);
  const [passwordErrorMsg, setPasswordErrorMsg] = useState(null);

  const fetchOwnerProfile = async () => {
    setProfileLoading(true);
    setProfileErrorMsg(null);
    try {
      const token = localStorage.getItem('driveease_token');
      const res = await fetch('/api/owner/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setProfileName(data.name || `${data.firstName || ''} ${data.lastName || ''}`.trim() || 'Owner');
        setProfileEmail(data.email || 'owner12@gmail.com');
        setProfilePhone(data.phone || data.phoneNumber || '');
        setProfileBusinessName(data.businessName || data.companyName || '');
        setProfileGstin(data.gstin || '');
      } else {
        setProfileErrorMsg(data.message || data.error || 'Failed to load owner profile');
      }
    } catch (err) {
      setProfileErrorMsg('Failed to connect to User Service');
    } finally {
      setProfileLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'profile') {
      fetchOwnerProfile();
    }
  }, [activeTab]);

  const handleUpdateOwnerProfile = async (e) => {
    e.preventDefault();
    setProfileStatusMsg(null);
    setProfileErrorMsg(null);

    // Validation: name required
    if (!profileName.trim()) {
      setProfileErrorMsg('Name is required.');
      return;
    }

    // Validation: phone 10 digits if provided
    if (profilePhone.trim()) {
      const digits = profilePhone.replace(/\D/g, '');
      if (digits.length !== 10) {
        setProfileErrorMsg('Phone number must be 10 digits if provided.');
        return;
      }
    }

    // Validation: GSTIN must be a valid 15-character format if provided
    if (profileGstin.trim()) {
      const cleanGstin = profileGstin.trim().toUpperCase();
      const gstinRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
      if (cleanGstin.length !== 15 || !gstinRegex.test(cleanGstin)) {
        setProfileErrorMsg('GSTIN must be a valid 15-character format if provided.');
        return;
      }
    }

    setProfileSaving(true);
    try {
      const token = localStorage.getItem('driveease_token');
      const payload = {
        name: profileName.trim(),
        phone: profilePhone.trim(),
        businessName: profileBusinessName.trim(),
        gstin: profileGstin.trim().toUpperCase()
      };

      const res = await fetch('/api/owner/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        setProfileStatusMsg('Profile updated');
        await fetchOwnerProfile();
        if (onUpdateUser) {
          onUpdateUser({
            ...currentUser,
            name: data.name || profileName.trim(),
            firstName: data.firstName || profileName.trim().split(' ')[0],
            lastName: data.lastName || (profileName.trim().split(' ').length > 1 ? profileName.trim().split(' ').slice(1).join(' ') : ''),
            phone: data.phone || data.phoneNumber || profilePhone.trim(),
            phoneNumber: data.phoneNumber || data.phone || profilePhone.trim(),
            businessName: data.businessName || profileBusinessName.trim(),
            gstin: data.gstin || profileGstin.trim()
          });
        }
      } else {
        setProfileErrorMsg(data.message || data.error || 'Failed to update profile');
      }
    } catch (err) {
      setProfileErrorMsg('Network error updating profile');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleChangeOwnerPassword = async (e) => {
    e.preventDefault();
    setPasswordStatusMsg(null);
    setPasswordErrorMsg(null);

    if (profileNewPassword.length < 6) {
      setPasswordErrorMsg('New password must be at least 6 characters long.');
      return;
    }

    if (profileNewPassword !== profileConfirmPassword) {
      setPasswordErrorMsg('New password and confirmation do not match.');
      return;
    }

    setPasswordSaving(true);
    try {
      const token = localStorage.getItem('driveease_token');
      const res = await fetch('/api/owner/profile/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: profileCurrentPassword,
          newPassword: profileNewPassword
        })
      });

      const data = await res.json();
      if (res.ok) {
        setPasswordStatusMsg('Password updated successfully');
        setProfileCurrentPassword('');
        setProfileNewPassword('');
        setProfileConfirmPassword('');
      } else {
        setPasswordErrorMsg(data.message || data.error || 'Failed to update password. Please check your current password.');
      }
    } catch (err) {
      setPasswordErrorMsg('Network error updating password');
    } finally {
      setPasswordSaving(false);
    }
  };

  // Fetch real backend data from User Service, Vehicle Service & Booking Service via Gateway
  const fetchEarningsAndBookings = async () => {
    setLoadingAnalytics(true);
    const token = localStorage.getItem('driveease_token');
    const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

    try {
      const [earningsRes, bookingsRes, customersRes] = await Promise.all([
        fetch('/api/v1/owner/earnings', { headers }).catch(() => null),
        fetch('/api/v1/owner/bookings', { headers }).catch(() => null),
        fetch('/api/v1/owner/customers', { headers }).catch(() => null)
      ]);

      if (earningsRes && earningsRes.ok) {
        const eData = await earningsRes.json();
        setEarningsData(eData);
      }

      if (bookingsRes && bookingsRes.ok) {
        const bData = await bookingsRes.json();
        setFleetBookings(bData.bookings || []);
      }

      if (customersRes && customersRes.ok) {
        const cData = await customersRes.json();
        const list = Array.isArray(cData) ? cData : (cData.customers || []);
        setRegisteredCustomers(list);
      }
    } catch (err) {
      console.error('Failed to fetch owner analytics:', err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  useEffect(() => {
    fetchEarningsAndBookings();
    const interval = setInterval(() => {
      fetchEarningsAndBookings();
    }, 20000); // Polling every 20 seconds
    return () => clearInterval(interval);
  }, [vehicles]);

  // Exclude sample data from real customer booking count (Requirement 3)
  const realCustomerBookings = fleetBookings.filter(b => !b.isSample && !b.id.startsWith('sample-'));

  // Computed summary metrics directly from database records (Requirement 2 & 6)
  const totalVehiclesCount = vehicles.length;
  const availableVehiclesCount = vehicles.filter(v => v.status === 'AVAILABLE').length;
  const rentedVehiclesCount = vehicles.filter(v => v.status === 'IN_USE' || v.status === 'RESERVED').length;
  const maintenanceVehiclesCount = vehicles.filter(v => v.status === 'IN_MAINTENANCE' || v.status === 'OUT_OF_SERVICE').length;
  
  const registeredCustomersCount = registeredCustomers.length;
  const totalBookingsCount = realCustomerBookings.length;
  const activeBookingsCount = realCustomerBookings.filter(b => b.status === 'ACTIVE').length;
  const upcomingBookingsCount = realCustomerBookings.filter(b => b.status === 'CONFIRMED' || b.status === 'UPCOMING').length;
  const completedBookingsCount = realCustomerBookings.filter(b => b.status === 'COMPLETED').length;
  const cancelledBookingsCount = realCustomerBookings.filter(b => b.status === 'CANCELLED').length;

  const openEditRateModal = (v) => {
    setSelectedVehicleForRateEdit(v);
    setNewDailyRateInput(v.dailyRate ? v.dailyRate.toString() : '3500');
    setRateModalError(null);
  };

  const handleSaveRateChange = async (e) => {
    e.preventDefault();
    if (!selectedVehicleForRateEdit) return;

    const numRate = parseFloat(newDailyRateInput);
    if (isNaN(numRate) || numRate <= 0) {
      setRateModalError('Please enter a valid positive daily rate in ₹ INR.');
      return;
    }

    try {
      const token = localStorage.getItem('driveease_token');
      const res = await fetch(`/api/v1/owner/vehicles/${selectedVehicleForRateEdit.id}/rate`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ dailyRate: numRate })
      });

      const data = await res.json();
      if (res.ok) {
        setStatusMsg(`Updated daily rental rate for ${selectedVehicleForRateEdit.make} ${selectedVehicleForRateEdit.model} to ₹${numRate.toLocaleString('en-IN')}/day.`);
        setSelectedVehicleForRateEdit(null);
        onRefreshVehicles();
        fetchEarningsAndBookings();
      } else {
        setRateModalError(data.error || 'Failed to update rate per day');
      }
    } catch (err) {
      setRateModalError('Network error connecting to Vehicle Service');
    }
  };

  const validateImageFile = (file) => {
    if (!file) return { valid: false };
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const validExt = /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!allowedTypes.includes(file.type) && !validExt) {
      return { valid: false, error: 'Invalid file format. Allowed types: JPG, JPEG, PNG, WEBP.' };
    }
    const maxSize = 2 * 1024 * 1024; // 2 MB
    if (file.size > maxSize) {
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      return { valid: false, error: `Image file exceeds 2 MB limit (${sizeMb} MB).` };
    }
    return { valid: true };
  };

  const handleAddImageChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const result = validateImageFile(file);
    if (!result.valid) {
      setAddImageValidationError(result.error);
      setAddImageFile(null);
      setAddImagePreview(null);
      if (addFileInputRef.current) addFileInputRef.current.value = '';
      return;
    }
    setAddImageValidationError(null);
    setAddImageFile(file);
    setAddImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveAddImage = () => {
    setAddImageFile(null);
    setAddImagePreview(null);
    setAddImageValidationError(null);
    if (addFileInputRef.current) addFileInputRef.current.value = '';
  };

  const openEditVehicleModal = (veh) => {
    setEditingVehicle(veh);
    setEditMake(veh.make || '');
    setEditModel(veh.model || '');
    setEditYear(veh.year ? String(veh.year) : '2024');
    setEditLicensePlate(veh.licensePlate || veh.registrationNumber || '');
    setEditCategory(veh.category || 'SUV');
    setEditFuelType(veh.fuelType || veh.fuel || 'Diesel');
    setEditDailyRate(veh.dailyRate !== undefined ? String(veh.dailyRate) : '3500');
    setEditStatus(veh.status || 'Available');
    setEditLocation(veh.location || '');
    setEditSeats(veh.seats !== null && veh.seats !== undefined ? String(veh.seats) : '');
    setEditTransmission(veh.transmission || '');
    setEditDescription(veh.description || '');
    setEditImageFile(null);
    setEditImagePreview(null);
    setEditRemoveImage(false);
    setEditImageValidationError(null);
    if (editFileInputRef.current) editFileInputRef.current.value = '';
  };

  const handleEditImageChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const result = validateImageFile(file);
    if (!result.valid) {
      setEditImageValidationError(result.error);
      setEditImageFile(null);
      setEditImagePreview(null);
      if (editFileInputRef.current) editFileInputRef.current.value = '';
      return;
    }
    setEditImageValidationError(null);
    setEditImageFile(file);
    setEditImagePreview(URL.createObjectURL(file));
    setEditRemoveImage(false);
  };

  const handleRemoveEditImage = () => {
    setEditImageFile(null);
    setEditImagePreview(null);
    setEditImageValidationError(null);
    setEditRemoveImage(true);
    if (editFileInputRef.current) editFileInputRef.current.value = '';
  };

  const handleAddVehicle = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('driveease_token');
      const formData = new FormData();
      formData.append('make', make);
      formData.append('model', model);
      formData.append('year', year);
      formData.append('licensePlate', licensePlate);
      formData.append('category', category);
      formData.append('fuelType', fuelType);
      formData.append('dailyRate', dailyRate);
      formData.append('status', status);
      formData.append('location', location);
      if (seats) formData.append('seats', seats);
      if (transmission) formData.append('transmission', transmission);
      if (description) formData.append('description', description);
      if (addImageFile) {
        formData.append('image', addImageFile);
      }

      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

      const res = await fetch('/api/v1/owner/vehicles', {
        method: 'POST',
        headers,
        body: formData
      });

      if (res.ok) {
        setStatusMsg(`Successfully onboarded ${make} ${model} (${licensePlate}) to fleet inventory (₹${parseFloat(dailyRate).toLocaleString('en-IN')}/day).`);
        setShowAddModal(false);
        setMake(''); setModel(''); setLicensePlate('');
        setAddImageFile(null); setAddImagePreview(null); setAddImageValidationError(null);
        if (addFileInputRef.current) addFileInputRef.current.value = '';
        onRefreshVehicles();
        fetchEarningsAndBookings();
      } else {
        const err = await res.json();
        setErrorMsg(err.error || err.message || 'Failed to add vehicle');
      }
    } catch (err) {
      setErrorMsg('Failed to connect to Vehicle Service');
    }
  };

  const handleEditVehicle = async (e) => {
    e.preventDefault();
    if (!editingVehicle) return;
    try {
      const token = localStorage.getItem('driveease_token');
      const formData = new FormData();
      formData.append('make', editMake);
      formData.append('model', editModel);
      formData.append('year', editYear);
      formData.append('licensePlate', editLicensePlate);
      formData.append('category', editCategory);
      formData.append('fuelType', editFuelType);
      formData.append('dailyRate', editDailyRate);
      formData.append('status', editStatus);
      formData.append('location', editLocation);
      if (editSeats !== '') formData.append('seats', editSeats);
      if (editTransmission !== '') formData.append('transmission', editTransmission);
      if (editDescription !== '') formData.append('description', editDescription);
      if (editImageFile) {
        formData.append('image', editImageFile);
      } else if (editRemoveImage) {
        formData.append('removeImage', 'true');
      }

      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};

      const res = await fetch(`/api/v1/owner/vehicles/${editingVehicle.id}`, {
        method: 'PUT',
        headers,
        body: formData
      });

      if (res.ok) {
        setStatusMsg(`Vehicle ${editMake} ${editModel} updated successfully.`);
        setEditingVehicle(null);
        setEditImageFile(null); setEditImagePreview(null); setEditImageValidationError(null);
        onRefreshVehicles();
        fetchEarningsAndBookings();
      } else {
        const err = await res.json();
        setErrorMsg(err.error || err.message || 'Failed to update vehicle');
      }
    } catch (err) {
      setErrorMsg('Failed to connect to Vehicle Service');
    }
  };

  const handleRemoveVehicle = async (vehicleId, makeModel) => {
    const targetVeh = vehicles.find(v => v.id === vehicleId);
    if (targetVeh && (targetVeh.status === 'RESERVED' || targetVeh.status === 'IN_USE')) {
      setErrorMsg(`Cannot remove ${makeModel}: Vehicle has active or confirmed bookings.`);
      return;
    }

    if (!window.confirm(`Are you sure you want to remove ${makeModel} from your fleet inventory?`)) return;

    try {
      const token = localStorage.getItem('driveease_token');
      const res = await fetch(`/api/v1/owner/vehicles/${vehicleId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setStatusMsg(`Vehicle ${makeModel} decommissioned and removed from inventory.`);
        onRefreshVehicles();
        fetchEarningsAndBookings();
      } else {
        const err = await res.json();
        setErrorMsg(err.message || 'Cannot delete vehicle with active bookings');
      }
    } catch (err) {
      setErrorMsg('Failed to remove vehicle from inventory');
    }
  };

  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    setCustModalError(null);
    setCustModalLoading(true);

    try {
      const token = localStorage.getItem('driveease_token');
      const res = await fetch('/api/v1/owner/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newCustName,
          email: newCustEmail,
          phone: newCustPhone,
          password: newCustPassword
        })
      });

      const data = await res.json();
      if (res.ok) {
        setStatusMsg(`Customer account created successfully for ${data.name || newCustName}!`);
        setShowAddCustomerModal(false);
        setNewCustName('');
        setNewCustEmail('');
        setNewCustPhone('');
        setNewCustPassword('');
        fetchEarningsAndBookings();
      } else {
        setCustModalError(data.message || data.error || 'Failed to create customer account');
      }
    } catch (err) {
      setCustModalError('Network error connecting to User Service');
    } finally {
      setCustModalLoading(false);
    }
  };

  const handleDeleteCustomer = async (customerId, customerName) => {
    if (!window.confirm(`Are you sure you want to permanently delete customer account for "${customerName}"?`)) {
      return;
    }

    try {
      const token = localStorage.getItem('driveease_token');
      const res = await fetch(`/api/v1/owner/customers/${customerId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      const data = await res.json();
      if (res.ok) {
        setStatusMsg(`Customer account for "${customerName}" was permanently removed.`);
        setRegisteredCustomers(prev => prev.filter(c => (c.id !== customerId && c.userId !== customerId)));
        fetchEarningsAndBookings();
      } else {
        setErrorMsg(data.message || data.error || 'Failed to delete customer account');
      }
    } catch (err) {
      setErrorMsg('Failed to delete customer account: Network error');
    }
  };

  const handleTransitionState = async (e) => {
    e.preventDefault();
    if (!selectedVehicleForState) return;

    setStatusMsg(null);
    setErrorMsg(null);

    try {
      const token = localStorage.getItem('driveease_token');
      const res = await fetch(`/api/v1/owner/vehicles/${selectedVehicleForState.id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: targetStatus, reason })
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || data.message || 'State machine transition rejected');
        return;
      }

      setStatusMsg(`Vehicle state machine updated: ${data.previousStatus || selectedVehicleForState.status} ➔ ${data.currentStatus || targetStatus}`);
      setSelectedVehicleForState(null);
      setReason('');
      onRefreshVehicles();
      fetchEarningsAndBookings();
    } catch (err) {
      setErrorMsg('Network error updating vehicle status');
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm(`Are you sure you want to cancel booking ${bookingId}?`)) return;

    try {
      const token = localStorage.getItem('driveease_token');
      const res = await fetch(`/api/v1/bookings/${bookingId}/cancel`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (res.ok) {
        setStatusMsg(`Booking ${bookingId} cancelled successfully.`);
        onRefreshVehicles();
        fetchEarningsAndBookings();
      } else {
        const err = await res.json();
        setErrorMsg(err.message || 'Failed to cancel booking');
      }
    } catch (err) {
      setErrorMsg('Failed to connect to Booking Service');
    }
  };

  const handleExecuteReturn = async (e) => {
    e.preventDefault();
    if (!selectedBookingForReturnInline) return;

    setIsProcessingReturn(true);
    setErrorMsg(null);

    try {
      const token = localStorage.getItem('driveease_token');
      const res = await fetch(`/api/v1/owner/bookings/${selectedBookingForReturnInline.id}/return`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          endOdometer: parseInt(returnOdometer) || 15000,
          inspectionNotes: returnNotes || 'Owner return inspection verified',
          damageFee: parseFloat(returnDamageFee) || 0
        })
      });

      const data = await res.json();

      if (res.ok) {
        setStatusMsg(`Vehicle return recorded for booking ${selectedBookingForReturnInline.id}. Status set to COMPLETED.`);
        setSelectedBookingForReturnInline(null);
        setReturnOdometer('');
        setReturnNotes('');
        setReturnDamageFee('0');
        onRefreshVehicles();
        fetchEarningsAndBookings();
      } else {
        setErrorMsg(data.message || 'Failed to process return');
      }
    } catch (err) {
      setErrorMsg('Network error recording return operation');
    } finally {
      setIsProcessingReturn(false);
    }
  };

  const getBadgeClass = (status) => {
    switch (status) {
      case 'AVAILABLE': return 'badge-available';
      case 'RESERVED': return 'badge-reserved';
      case 'IN_USE': return 'badge-in-use';
      case 'IN_MAINTENANCE': return 'badge-maintenance';
      case 'OUT_OF_SERVICE': return 'badge-out-service';
      case 'CONFIRMED': return 'badge-reserved';
      case 'ACTIVE': return 'badge-in-use';
      case 'COMPLETED': return 'badge-available';
      case 'CANCELLED': return 'badge-out-service';
      default: return 'badge-available';
    }
  };

  // Filtered vehicles list
  const filteredVehicles = vehicles.filter(v => {
    const matchesSearch = v.make.toLowerCase().includes(vehicleSearch.toLowerCase()) ||
                          v.model.toLowerCase().includes(vehicleSearch.toLowerCase()) ||
                          v.licensePlate.toLowerCase().includes(vehicleSearch.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || v.status === statusFilter;
    const matchesCategory = categoryFilter === 'ALL' || v.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  // Filtered bookings list for Bookings tab
  const filteredBookings = realCustomerBookings.filter(b => {
    const custName = b.customer?.name || b.customerName || b.userName || '';
    const custEmail = b.customer?.email || b.customerEmail || b.userEmail || '';
    const vehName = b.vehicleInfo || b.vehicleName || '';

    const matchesSearch = b.id.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                          (b.userId && b.userId.toLowerCase().includes(bookingSearch.toLowerCase())) ||
                          custName.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                          custEmail.toLowerCase().includes(bookingSearch.toLowerCase()) ||
                          vehName.toLowerCase().includes(bookingSearch.toLowerCase());
    const matchesStatus = bookingStatusFilter === 'ALL' || b.status === bookingStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filtered Registered Customers list (Requirement 5)
  const filteredCustomers = registeredCustomers.filter(c => {
    const name = c.name || `${c.firstName || ''} ${c.lastName || ''}`;
    const search = customerSearch.toLowerCase();
    return name.toLowerCase().includes(search) ||
           c.email.toLowerCase().includes(search) ||
           (c.userId && c.userId.toLowerCase().includes(search)) ||
           (c.phone && c.phone.toLowerCase().includes(search));
  });

  // Currently rented vehicles for Return tab
  const rentedBookings = realCustomerBookings.filter(b => b.status === 'ACTIVE' || b.status === 'CONFIRMED');

  const sidebarMenuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'vehicles', label: 'Vehicle Management', icon: Car, count: vehicles.length },
    { id: 'availability', label: 'Availability', icon: Calendar },
    { id: 'customers', label: 'Registered Customers', icon: Users, count: registeredCustomersCount },
    { id: 'bookings', label: 'Bookings', icon: Calendar, count: totalBookingsCount },
    { id: 'returns', label: 'Returns', icon: RotateCcw, count: rentedBookings.length },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench, count: maintenanceVehiclesCount },
    { id: 'reports', label: 'Reports', icon: TrendingUp },
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'logout', label: 'Logout', icon: LogOut, isLogout: true }
  ];

  return (
    <div style={{ display: 'flex', minHeight: 'calc(100vh - 70px)', background: '#090d16', color: '#f8fafc' }}>
      
      {/* 1. DARK NAVY SIDEBAR MENU */}
      <aside style={{
        width: '260px',
        background: '#0b1329',
        borderRight: '1px solid rgba(255,255,255,0.08)',
        padding: '24px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        flexShrink: 0,
        overflowY: 'auto'
      }}>
        <div style={{ padding: '0 12px 16px 12px', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '8px' }}>
          <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#38bdf8', fontWeight: 800 }}>
            Fleet Portal
          </div>
          <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#ffffff', marginTop: '2px' }}>
            Owner Control
          </div>
          {currentUser && (
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Shield size={12} color="#34d399" /> {currentUser.name || `${currentUser.firstName || ''} ${currentUser.lastName || ''}`.trim() || 'Owner'}
            </div>
          )}
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
          {sidebarMenuItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`sidebar-item-${item.id}`}
                onClick={() => {
                  if (item.isLogout) {
                    if (onLogout) onLogout();
                  } else {
                    setActiveTab(item.id);
                  }
                }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justify: 'space-between',
                  width: '100%',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: isActive ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.25) 0%, rgba(29, 78, 216, 0.25) 100%)' : 'transparent',
                  border: isActive ? '1px solid rgba(59, 130, 246, 0.4)' : '1px solid transparent',
                  color: item.isLogout ? '#fb7185' : (isActive ? '#38bdf8' : 'var(--text-muted)'),
                  fontWeight: isActive ? 700 : 500,
                  fontSize: '0.9rem',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 0.15s ease'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <Icon size={18} color={item.isLogout ? '#fb7185' : (isActive ? '#38bdf8' : 'var(--text-muted)')} />
                  <span>{item.label}</span>
                </div>

                {item.count !== undefined && item.count > 0 && (
                  <span style={{
                    background: isActive ? '#3b82f6' : 'rgba(255,255,255,0.08)',
                    color: '#ffffff',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    padding: '2px 8px',
                    borderRadius: '10px'
                  }}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div style={{ background: 'rgba(15,23,42,0.8)', padding: '12px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--glass-border)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <div>Microservices Architecture</div>
          <div style={{ color: '#34d399', fontWeight: 700, marginTop: '2px' }}>Eureka Registry Connected</div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main style={{ flex: 1, padding: '28px 36px', overflowY: 'auto' }}>
        
        {/* Top Header Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#ffffff', display: 'flex', alignItems: 'center', gap: '10px' }}>
              {sidebarMenuItems.find(m => m.id === activeTab)?.label || 'Owner Dashboard'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginTop: '2px' }}>
              DriveEase Fleet Operations • Live Vehicle Inventory & Customer Accounts
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => { onRefreshVehicles(); fetchEarningsAndBookings(); }} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RefreshCw size={15} /> Refresh Data
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Plus size={15} /> Add Vehicle
            </button>
          </div>
        </div>

        {/* Global Toast Messages */}
        {statusMsg && (
          <div style={{ background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16,185,129,0.3)', color: '#34d399', padding: '12px 18px', borderRadius: 'var(--radius-md)', marginBottom: '20px', fontSize: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>✓ {statusMsg}</span>
            <X size={16} style={{ cursor: 'pointer' }} onClick={() => setStatusMsg(null)} />
          </div>
        )}

        {errorMsg && (
          <div style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.4)', color: '#fb7185', padding: '12px 18px', borderRadius: 'var(--radius-md)', marginBottom: '20px', fontSize: '0.9rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>⚠ {errorMsg}</span>
            <X size={16} style={{ cursor: 'pointer' }} onClick={() => setErrorMsg(null)} />
          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 1: DASHBOARD OVERVIEW */}
        {/* ==================================================================== */}
        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            
            {/* Summary Cards Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
              
              <div className="glass-panel" style={{ padding: '20px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Vehicles</span>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#ffffff', marginTop: '6px' }}>{totalVehiclesCount}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Registered in fleet</div>
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Available Vehicles</span>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#34d399', marginTop: '6px' }}>{availableVehiclesCount}</div>
                <div style={{ fontSize: '0.8rem', color: '#34d399', marginTop: '4px' }}>Ready for customer rental</div>
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Registered Customers</span>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#38bdf8', marginTop: '6px' }}>{registeredCustomersCount}</div>
                <div style={{ fontSize: '0.8rem', color: '#38bdf8', marginTop: '4px' }}>Verified customer accounts</div>
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Total Bookings</span>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#a78bfa', marginTop: '6px' }}>{totalBookingsCount} Bookings</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Actual stored reservations</div>
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Active Bookings</span>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--accent-emerald)', marginTop: '6px' }}>{activeBookingsCount}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--accent-emerald)', marginTop: '4px' }}>Ongoing customer rentals</div>
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Under Maintenance</span>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#fbbf24', marginTop: '6px' }}>{maintenanceVehiclesCount}</div>
                <div style={{ fontSize: '0.8rem', color: '#fbbf24', marginTop: '4px' }}>In service / repair</div>
              </div>

            </div>

            {/* Fleet Status Summary & Quick Actions */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
              
              {/* Recent Active Reservations Overview */}
              <div className="glass-panel" style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>Recent Customer Bookings</h3>
                  <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab('bookings')}>
                    View All ({realCustomerBookings.length})
                  </button>
                </div>

                {realCustomerBookings.length === 0 ? (
                  <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    <Calendar size={38} color="var(--accent-cyan)" style={{ margin: '0 auto 12px auto', opacity: 0.6, display: 'block' }} />
                    <h4 style={{ fontSize: '1.05rem', color: '#ffffff', marginBottom: '6px', fontWeight: 700 }}>No Bookings Yet</h4>
                    <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto' }}>
                      No bookings yet. Bookings will appear here when customers reserve vehicles.
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {realCustomerBookings.slice(0, 5).map(b => (
                      <div key={b.id} style={{ background: 'rgba(15,23,42,0.6)', padding: '14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <div style={{ width: '50px', height: '38px', borderRadius: '6px', overflow: 'hidden', flexShrink: 0, border: '1px solid var(--glass-border)' }}>
                            <VehicleImage src={b.vehicle?.imageUrl || b.vehicleImageUrl || b.vehiclePhotoUrl} alt={b.vehicleInfo} size={18} showLabel={false} />
                          </div>
                          <div>
                            <strong style={{ color: '#ffffff', display: 'block' }}>{b.vehicleInfo}</strong>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              Customer: <strong>{b.customer?.name || b.customerName || b.userName || 'Verified Customer'}</strong> (ID: <code style={{ color: 'var(--accent-cyan)' }}>{b.userId}</code>)
                            </span>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span className={`badge ${getBadgeClass(b.status)}`}>{b.status}</span>
                          <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--accent-emerald)', fontWeight: 700, marginTop: '4px' }}>
                            {formatCurrency(b.totalAmount || b.amount)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Action Shortcuts */}
              <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#ffffff' }}>Quick Shortcuts</h3>
                
                <button className="btn btn-primary" onClick={() => setShowAddModal(true)} style={{ width: '100%', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Plus size={18} /> Add New Vehicle
                </button>

                <button className="btn btn-secondary" onClick={() => setActiveTab('customers')} style={{ width: '100%', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Users size={18} /> Registered Customers ({registeredCustomersCount})
                </button>

                <button className="btn btn-secondary" onClick={() => setActiveTab('vehicles')} style={{ width: '100%', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <Car size={18} /> Fleet Inventory ({vehicles.length})
                </button>

                <button className="btn btn-secondary" onClick={() => setActiveTab('returns')} style={{ width: '100%', padding: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                  <RotateCcw size={18} /> Process Return ({rentedBookings.length})
                </button>
              </div>

            </div>

          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 2: VEHICLE MANAGEMENT */}
        {/* ==================================================================== */}
        {activeTab === 'vehicles' && (
          <AdminVehiclesTab
            vehicles={vehicles}
            filteredVehicles={filteredVehicles}
            vehicleSearch={vehicleSearch}
            setVehicleSearch={setVehicleSearch}
            statusFilter={statusFilter}
            setStatusFilter={setStatusFilter}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            formatCurrency={formatCurrency}
            getBadgeClass={getBadgeClass}
            openEditRateModal={openEditRateModal}
            openEditVehicleModal={openEditVehicleModal}
            setSelectedVehicleForState={setSelectedVehicleForState}
            setErrorMsg={setErrorMsg}
            handleRemoveVehicle={handleRemoveVehicle}
          />
        )}

        {/* ==================================================================== */}
        {/* TAB 3: AVAILABILITY */}
        {/* ==================================================================== */}
        {activeTab === 'availability' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px', color: '#ffffff' }}>Vehicle Availability Schedule</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '20px' }}>
                Date-specific availability matrix verified via Booking Service overlap detection.
              </p>

              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '20px' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Target Check Date:</label>
                <input
                  type="date"
                  className="input-field"
                  style={{ width: 'fit-content' }}
                  value={availabilityDate}
                  onChange={e => setAvailabilityDate(e.target.value)}
                />
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(15,23,42,0.8)', borderBottom: '1px solid var(--glass-border)' }}>
                    <th style={{ padding: '14px 18px' }}>Vehicle Model</th>
                    <th style={{ padding: '14px 18px' }}>Registration Plate</th>
                    <th style={{ padding: '14px 18px' }}>Current State</th>
                    <th style={{ padding: '14px 18px' }}>Availability on {availabilityDate}</th>
                    <th style={{ padding: '14px 18px', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map(v => {
                    const isReservedOnDate = realCustomerBookings.some(b => {
                      if (b.vehicleId !== v.id || b.status === 'CANCELLED') return false;
                      const s = new Date(b.startDate || b.pickupDate).getTime();
                      const e = new Date(b.endDate || b.returnDate).getTime();
                      const target = new Date(availabilityDate).getTime();
                      return target >= s && target <= e;
                    });

                    let dateStatusLabel = 'AVAILABLE';
                    let dateBadgeClass = 'badge-available';

                    if (v.status === 'IN_MAINTENANCE') {
                      dateStatusLabel = 'BLOCKED (UNDER MAINTENANCE)';
                      dateBadgeClass = 'badge-maintenance';
                    } else if (v.status === 'OUT_OF_SERVICE') {
                      dateStatusLabel = 'OUT OF SERVICE';
                      dateBadgeClass = 'badge-out-service';
                    } else if (isReservedOnDate) {
                      dateStatusLabel = 'RESERVED / RENTED';
                      dateBadgeClass = 'badge-reserved';
                    }

                    return (
                      <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '14px 18px', fontWeight: 600, color: '#ffffff' }}>{v.make} {v.model}</td>
                        <td style={{ padding: '14px 18px', fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>{v.licensePlate}</td>
                        <td style={{ padding: '14px 18px' }}>
                          <span className={`badge ${getBadgeClass(v.status)}`}>{v.status}</span>
                        </td>
                        <td style={{ padding: '14px 18px' }}>
                          <span className={`badge ${dateBadgeClass}`}>{dateStatusLabel}</span>
                        </td>
                        <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setSelectedVehicleForState(v);
                              setErrorMsg(null);
                            }}
                          >
                            Update Status
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 4: REGISTERED CUSTOMERS (Requirement 5 & 6) */}
        {/* ==================================================================== */}
        {activeTab === 'customers' && (
          <AdminCustomersTab
            filteredCustomers={filteredCustomers}
            customerSearch={customerSearch}
            setCustomerSearch={setCustomerSearch}
            setCustModalError={setCustModalError}
            setShowAddCustomerModal={setShowAddCustomerModal}
            handleDeleteCustomer={handleDeleteCustomer}
          />
        )}

        {/* ==================================================================== */}
        {/* TAB 5: BOOKING MANAGEMENT */}
        {/* ==================================================================== */}
        {activeTab === 'bookings' && (
          <AdminBookingsTab
            vehicles={vehicles}
            realCustomerBookings={realCustomerBookings}
            filteredBookings={filteredBookings}
            bookingSearch={bookingSearch}
            setBookingSearch={setBookingSearch}
            bookingStatusFilter={bookingStatusFilter}
            setBookingStatusFilter={setBookingStatusFilter}
            upcomingBookingsCount={upcomingBookingsCount}
            activeBookingsCount={activeBookingsCount}
            completedBookingsCount={completedBookingsCount}
            cancelledBookingsCount={cancelledBookingsCount}
            getBadgeClass={getBadgeClass}
            formatCurrency={formatCurrency}
            setSelectedBookingForDetailsModal={setSelectedBookingForDetailsModal}
            handleCancelBooking={handleCancelBooking}
          />
        )}

        {/* ==================================================================== */}
        {/* TAB 6: RETURNS */}
        {/* ==================================================================== */}
        {activeTab === 'returns' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px', color: '#ffffff' }}>Active Fleet Returns</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '20px' }}>
                Inspect currently rented fleet vehicles, record return odometer readings, and update booking status to COMPLETED.
              </p>

              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(15,23,42,0.8)', borderBottom: '1px solid var(--glass-border)' }}>
                    <th style={{ padding: '14px 18px' }}>Booking ID</th>
                    <th style={{ padding: '14px 18px' }}>Vehicle Rented</th>
                    <th style={{ padding: '14px 18px' }}>Customer Renter</th>
                    <th style={{ padding: '14px 18px' }}>Scheduled Return Date</th>
                    <th style={{ padding: '14px 18px' }}>Status</th>
                    <th style={{ padding: '14px 18px', textAlign: 'right' }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {rentedBookings.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)' }}>
                        <CheckCircle size={36} color="#34d399" style={{ margin: '0 auto 10px auto', display: 'block' }} />
                        <h4 style={{ fontSize: '1.1rem', color: '#ffffff', marginBottom: '4px' }}>No Pending Vehicle Returns</h4>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                          All rented vehicles have been safely returned and audited.
                        </p>
                      </td>
                    </tr>
                  ) : (
                    rentedBookings.map(b => (
                      <tr key={b.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '14px 18px', fontFamily: 'monospace', color: 'var(--accent-cyan)', fontWeight: 700 }}>
                          {b.id}
                        </td>
                        <td style={{ padding: '14px 18px', fontWeight: 600, color: '#ffffff' }}>{b.vehicleInfo}</td>
                        <td style={{ padding: '14px 18px' }}>
                          {b.customer?.name || b.customerName || b.userName || 'Verified Customer'}
                        </td>
                        <td style={{ padding: '14px 18px', color: 'var(--text-muted)' }}>
                          {b.endDate ? new Date(b.endDate).toLocaleDateString() : '—'}
                        </td>
                        <td style={{ padding: '14px 18px' }}>
                          <span className={`badge ${getBadgeClass(b.status)}`}>{b.status}</span>
                        </td>
                        <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => setSelectedBookingForReturnInline(b)}
                          >
                            <RotateCcw size={14} style={{ marginRight: '4px' }} /> Record Return
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 7: MAINTENANCE */}
        {/* ==================================================================== */}
        {activeTab === 'maintenance' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px', color: '#ffffff' }}>Fleet Maintenance Operations</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '20px' }}>
                Vehicles marked as IN_MAINTENANCE are automatically blocked from being reserved by customers.
              </p>

              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(15,23,42,0.8)', borderBottom: '1px solid var(--glass-border)' }}>
                    <th style={{ padding: '14px 18px' }}>Vehicle Model</th>
                    <th style={{ padding: '14px 18px' }}>Registration Plate</th>
                    <th style={{ padding: '14px 18px' }}>Depot Location</th>
                    <th style={{ padding: '14px 18px' }}>Status</th>
                    <th style={{ padding: '14px 18px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map(v => (
                    <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                      <td style={{ padding: '14px 18px', fontWeight: 600, color: '#ffffff' }}>{v.make} {v.model}</td>
                      <td style={{ padding: '14px 18px', fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>{v.licensePlate}</td>
                      <td style={{ padding: '14px 18px', color: 'var(--text-muted)' }}>{v.location}</td>
                      <td style={{ padding: '14px 18px' }}>
                        <span className={`badge ${getBadgeClass(v.status)}`}>{v.status}</span>
                      </td>
                      <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                        {v.status === 'IN_MAINTENANCE' ? (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => {
                              setSelectedVehicleForState(v);
                              setTargetStatus('AVAILABLE');
                            }}
                          >
                            <CheckCircle size={14} style={{ marginRight: '4px' }} /> Restore to Service
                          </button>
                        ) : (
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setSelectedVehicleForState(v);
                              setTargetStatus('IN_MAINTENANCE');
                            }}
                          >
                            <Wrench size={14} style={{ marginRight: '4px' }} /> Flag Maintenance
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 8: REPORTS */}
        {/* ==================================================================== */}
        {activeTab === 'reports' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div className="glass-panel" style={{ padding: '20px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Fleet Utilization</span>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--accent-emerald)', marginTop: '6px' }}>
                  {vehicles.length > 0 ? Math.round((rentedVehiclesCount / vehicles.length) * 100) : 0}%
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Active fleet utilization</div>
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Total Fleet Earnings</span>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: '#38bdf8', marginTop: '6px' }}>
                  {earningsData?.formattedTotalRevenue || formatCurrency(realCustomerBookings.reduce((acc, b) => acc + (b.totalAmount?.amount || b.subtotal || 0), 0))}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Aggregated across backend bookings</div>
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Completed Rentals</span>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#34d399', marginTop: '6px' }}>
                  {completedBookingsCount}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Successful trips</div>
              </div>

              <div className="glass-panel" style={{ padding: '20px' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>Cancelled Bookings</span>
                <div style={{ fontSize: '2.2rem', fontWeight: 800, color: '#fb7185', marginTop: '6px' }}>
                  {cancelledBookingsCount}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>Cancelled reservations</div>
              </div>
            </div>

            <div className="glass-panel" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '6px', color: '#ffffff' }}>Per-Vehicle Earnings Summary (INR ₹)</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '20px' }}>
                Revenue generated from actual customer bookings stored in the database.
              </p>

              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ background: 'rgba(15,23,42,0.8)', borderBottom: '1px solid var(--glass-border)' }}>
                    <th style={{ padding: '14px 18px' }}>Vehicle Model</th>
                    <th style={{ padding: '14px 18px' }}>Registration Plate</th>
                    <th style={{ padding: '14px 18px' }}>Daily Rate</th>
                    <th style={{ padding: '14px 18px' }}>Total Bookings</th>
                    <th style={{ padding: '14px 18px', textAlign: 'right' }}>Total Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map(v => {
                    const vehBookings = realCustomerBookings.filter(b => b.vehicleId === v.id);
                    const vehRevenue = vehBookings.reduce((acc, b) => acc + (b.totalAmount?.amount || b.subtotal || 0), 0);
                    return (
                      <tr key={v.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                        <td style={{ padding: '14px 18px', fontWeight: 600, color: '#ffffff' }}>{v.make} {v.model}</td>
                        <td style={{ padding: '14px 18px', fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>{v.licensePlate}</td>
                        <td style={{ padding: '14px 18px' }}>₹{v.dailyRate.toLocaleString('en-IN')}/day</td>
                        <td style={{ padding: '14px 18px' }}>{vehBookings.length} rentals</td>
                        <td style={{ padding: '14px 18px', textAlign: 'right', fontWeight: 800, color: 'var(--accent-emerald)' }}>
                          ₹{vehRevenue.toLocaleString('en-IN')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

          </div>
        )}

        {/* ==================================================================== */}
        {/* TAB 9: MY PROFILE (Requirement 3) */}
        {/* ==================================================================== */}
        {activeTab === 'profile' && (
          <AdminProfileTab
            profileStatusMsg={profileStatusMsg}
            profileErrorMsg={profileErrorMsg}
            profileLoading={profileLoading}
            profileName={profileName}
            setProfileName={setProfileName}
            profileEmail={profileEmail}
            profilePhone={profilePhone}
            setProfilePhone={setProfilePhone}
            profileBusinessName={profileBusinessName}
            setProfileBusinessName={setProfileBusinessName}
            profileGstin={profileGstin}
            setProfileGstin={setProfileGstin}
            profileSaving={profileSaving}
            handleUpdateOwnerProfile={handleUpdateOwnerProfile}
            passwordStatusMsg={passwordStatusMsg}
            passwordErrorMsg={passwordErrorMsg}
            profileCurrentPassword={profileCurrentPassword}
            setProfileCurrentPassword={setProfileCurrentPassword}
            profileNewPassword={profileNewPassword}
            setProfileNewPassword={setProfileNewPassword}
            profileConfirmPassword={profileConfirmPassword}
            setProfileConfirmPassword={setProfileConfirmPassword}
            passwordSaving={passwordSaving}
            handleChangeOwnerPassword={handleChangeOwnerPassword}
          />
        )}

      </main>

      {/* ==================================================================== */}
      {/* MODALS */}
      {/* ==================================================================== */}

      {/* View Booking Details Modal */}
      {selectedBookingForDetailsModal && (
        <div className="modal-overlay" onClick={() => setSelectedBookingForDetailsModal(null)}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ padding: '28px', maxWidth: '580px' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '14px' }}>
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#ffffff' }}>Booking & Customer Details</h3>
                <span style={{ fontSize: '0.82rem', color: 'var(--accent-cyan)', fontFamily: 'monospace' }}>
                  Booking ID: {selectedBookingForDetailsModal.id}
                </span>
              </div>
              <button onClick={() => setSelectedBookingForDetailsModal(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
              
              {/* Customer Profile Section */}
              <div style={{ background: 'rgba(15,23,42,0.8)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)' }}>
                <h4 style={{ fontSize: '0.85rem', color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', fontWeight: 800 }}>
                  👤 Customer Details (User Service)
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.88rem' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Customer Name</span>
                    <strong style={{ color: '#ffffff' }}>{selectedBookingForDetailsModal.customerName}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Customer ID</span>
                    <strong style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>{selectedBookingForDetailsModal.userId}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Email Address</span>
                    <strong style={{ color: '#ffffff' }}>✉ {selectedBookingForDetailsModal.customerEmail}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Phone Number</span>
                    <strong style={{ color: '#ffffff' }}>📞 {selectedBookingForDetailsModal.customerPhone}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Driver License</span>
                    <strong style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>🪪 {selectedBookingForDetailsModal.customerLicense}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Registered Address</span>
                    <strong style={{ color: '#ffffff' }}>🏠 {selectedBookingForDetailsModal.customerAddress}</strong>
                  </div>
                </div>
              </div>

              {/* Vehicle & Reservation Section */}
              <div style={{ background: 'rgba(15,23,42,0.8)', padding: '16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--glass-border)' }}>
                <h4 style={{ fontSize: '0.85rem', color: '#34d399', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px', fontWeight: 800 }}>
                  🚗 Vehicle & Reservation Details
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.88rem' }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Vehicle Model</span>
                    <strong style={{ color: '#ffffff' }}>{selectedBookingForDetailsModal.vehModel}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Registration Number</span>
                    <strong style={{ fontFamily: 'monospace', color: 'var(--accent-cyan)' }}>{selectedBookingForDetailsModal.regNumber}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Start Date</span>
                    <strong style={{ color: '#ffffff' }}>{selectedBookingForDetailsModal.startDate ? new Date(selectedBookingForDetailsModal.startDate).toLocaleDateString() : '—'}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>End Date</span>
                    <strong style={{ color: '#ffffff' }}>{selectedBookingForDetailsModal.endDate ? new Date(selectedBookingForDetailsModal.endDate).toLocaleDateString() : '—'}</strong>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Booking Status</span>
                    <span className={`badge ${getBadgeClass(selectedBookingForDetailsModal.status)}`}>{selectedBookingForDetailsModal.status}</span>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Total Tariff (18% GST)</span>
                    <strong style={{ color: 'var(--accent-emerald)', fontSize: '1rem' }}>
                      {formatCurrency(selectedBookingForDetailsModal.totalAmount || selectedBookingForDetailsModal.amount)}
                    </strong>
                  </div>
                </div>
              </div>

              <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setSelectedBookingForDetailsModal(null)}>
                Close Details
              </button>

            </div>
          </div>
        </div>
      )}

      {/* Add Vehicle Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ padding: '30px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '16px', color: '#ffffff' }}>Add New Fleet Vehicle</h3>

            <form onSubmit={handleAddVehicle}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Make</label>
                  <input type="text" className="input-field" placeholder="e.g. Tata" value={make} onChange={e => setMake(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Model</label>
                  <input type="text" className="input-field" placeholder="e.g. Nexon EV Max" value={model} onChange={e => setModel(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Registration Number</label>
                  <input type="text" className="input-field" placeholder="e.g. TN-09-AB-1234" value={licensePlate} onChange={e => setLicensePlate(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Year</label>
                  <input type="number" className="input-field" placeholder="2024" value={year} onChange={e => setYear(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Daily Rate (₹)</label>
                  <input type="number" step="0.01" className="input-field" placeholder="3499.50" value={dailyRate} onChange={e => setDailyRate(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Fleet Category *</label>
                  <select className="input-field" value={category} onChange={e => setCategory(e.target.value)}>
                    <option value="SUV">SUV</option>
                    <option value="SEDAN">SEDAN</option>
                    <option value="LUXURY">LUXURY</option>
                    <option value="ELECTRIC">ELECTRIC</option>
                    <option value="TRUCK">TRUCK</option>
                    <option value="HATCHBACK">HATCHBACK</option>
                    <option value="SPORTS">SPORTS</option>
                    <option value="VAN">VAN</option>
                    <option value="COUPE">COUPE</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Fuel Type *</label>
                  <select className="input-field" value={fuelType} onChange={e => setFuelType(e.target.value)}>
                    <option value="Diesel">Diesel</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="CNG">CNG</option>
                    <option value="GASOLINE">GASOLINE</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Status *</label>
                  <select className="input-field" value={status} onChange={e => setStatus(e.target.value)}>
                    <option value="Available">Available</option>
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="IN_MAINTENANCE">IN_MAINTENANCE</option>
                    <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Location Depot</label>
                  <input type="text" className="input-field" value={location} onChange={e => setLocation(e.target.value)} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Seats</label>
                  <input type="number" className="input-field" placeholder="5" value={seats} onChange={e => setSeats(e.target.value)} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Transmission</label>
                  <select className="input-field" value={transmission} onChange={e => setTransmission(e.target.value)}>
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Description (optional)</label>
                <input type="text" className="input-field" placeholder="Vehicle highlights or notes..." value={description} onChange={e => setDescription(e.target.value)} />
              </div>

              {/* Add Image (optional) Section */}
              <div style={{ background: 'rgba(15,23,42,0.6)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--glass-border)', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#ffffff' }}>
                    Add Image <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span>
                  </label>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>JPG, JPEG, PNG, WEBP (Max 2 MB)</span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <input
                    type="file"
                    ref={addFileInputRef}
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    onChange={handleAddImageChange}
                    style={{ display: 'none' }}
                    id="add-vehicle-file-input"
                  />
                  <label
                    htmlFor="add-vehicle-file-input"
                    className="btn btn-secondary btn-sm"
                    style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}
                  >
                    <ImageIcon size={14} /> Choose File
                  </label>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {addImageFile ? addImageFile.name : 'No file chosen'}
                  </span>
                </div>

                {addImageValidationError && (
                  <div style={{ color: '#fb7185', fontSize: '0.78rem', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <AlertTriangle size={14} style={{ shrink: 0 }} />
                    <span>{addImageValidationError} (Vehicle can still be saved without an image)</span>
                  </div>
                )}

                {addImagePreview && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px', background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '6px' }}>
                    <img
                      src={addImagePreview}
                      alt="Preview"
                      style={{ width: '80px', height: '56px', objectFit: 'cover', borderRadius: '4px', border: '1px solid var(--glass-border)' }}
                    />
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: '0.78rem', color: '#34d399', fontWeight: 600, display: 'block' }}>✓ Image ready for upload</span>
                      <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>{(addImageFile?.size / 1024).toFixed(1)} KB</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveAddImage}
                      className="btn btn-danger btn-sm"
                      style={{ padding: '3px 8px', fontSize: '0.72rem' }}
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowAddModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>Save to Inventory</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Vehicle Modal */}
      {editingVehicle && (
        <div className="modal-overlay" onClick={() => setEditingVehicle(null)}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ padding: '30px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: '16px', color: '#ffffff' }}>Edit Fleet Vehicle</h3>

            <form onSubmit={handleEditVehicle}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Make</label>
                  <input type="text" className="input-field" value={editMake} onChange={e => setEditMake(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Model</label>
                  <input type="text" className="input-field" value={editModel} onChange={e => setEditModel(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Registration Number</label>
                  <input type="text" className="input-field" value={editLicensePlate} onChange={e => setEditLicensePlate(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Year</label>
                  <input type="number" className="input-field" value={editYear} onChange={e => setEditYear(e.target.value)} required />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Daily Rate (₹)</label>
                  <input type="number" step="0.01" className="input-field" value={editDailyRate} onChange={e => setEditDailyRate(e.target.value)} required />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Fleet Category *</label>
                  <select className="input-field" value={editCategory} onChange={e => setEditCategory(e.target.value)}>
                    <option value="SUV">SUV</option>
                    <option value="SEDAN">SEDAN</option>
                    <option value="LUXURY">LUXURY</option>
                    <option value="ELECTRIC">ELECTRIC</option>
                    <option value="TRUCK">TRUCK</option>
                    <option value="HATCHBACK">HATCHBACK</option>
                    <option value="SPORTS">SPORTS</option>
                    <option value="VAN">VAN</option>
                    <option value="COUPE">COUPE</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Fuel Type *</label>
                  <select className="input-field" value={editFuelType} onChange={e => setEditFuelType(e.target.value)}>
                    <option value="Diesel">Diesel</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="CNG">CNG</option>
                    <option value="GASOLINE">GASOLINE</option>
                    <option value="ELECTRIC">ELECTRIC</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Status *</label>
                  <select className="input-field" value={editStatus} onChange={e => setEditStatus(e.target.value)}>
                    <option value="Available">Available</option>
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="RESERVED">RESERVED</option>
                    <option value="IN_USE">IN_USE</option>
                    <option value="IN_MAINTENANCE">IN_MAINTENANCE</option>
                    <option value="OUT_OF_SERVICE">OUT_OF_SERVICE</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Location Depot</label>
                  <input type="text" className="input-field" value={editLocation} onChange={e => setEditLocation(e.target.value)} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Seats</label>
                  <input type="number" className="input-field" value={editSeats} onChange={e => setEditSeats(e.target.value)} />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Transmission</label>
                  <select className="input-field" value={editTransmission} onChange={e => setEditTransmission(e.target.value)}>
                    <option value="">—</option>
                    <option value="Automatic">Automatic</option>
                    <option value="Manual">Manual</option>
                  </select>
                </div>
              </div>

              <div style={{ marginBottom: '16px' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Description (optional)</label>
                <input type="text" className="input-field" value={editDescription} onChange={e => setEditDescription(e.target.value)} />
              </div>

              {/* Add / Replace Image Section */}
              <div style={{ background: 'rgba(15,23,42,0.6)', padding: '14px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--glass-border)', marginBottom: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 700, color: '#ffffff' }}>
                    Add Image <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(optional)</span>
                  </label>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>JPG, JPEG, PNG, WEBP (Max 2 MB)</span>
                </div>

                {/* Current / New Image Preview */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '10px' }}>
                  <div style={{ width: '84px', height: '60px', borderRadius: '6px', overflow: 'hidden', border: '1px solid var(--glass-border)', flexShrink: 0 }}>
                    {editImagePreview ? (
                      <img src={editImagePreview} alt="New Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : editRemoveImage ? (
                      <VehicleImage src={null} alt="No image" size={20} showLabel={false} />
                    ) : (
                      <VehicleImage src={editingVehicle.imageUrl || editingVehicle.photoUrl} alt={editingVehicle.make} size={20} showLabel={false} />
                    )}
                  </div>
                  <div>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'block' }}>
                      {editImagePreview
                        ? `New image: ${editImageFile?.name}`
                        : editRemoveImage
                        ? 'Image marked for deletion'
                        : (editingVehicle.imageUrl || editingVehicle.photoUrl)
                        ? 'Current vehicle image'
                        : 'No image uploaded'}
                    </span>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                      <input
                        type="file"
                        ref={editFileInputRef}
                        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                        onChange={handleEditImageChange}
                        style={{ display: 'none' }}
                        id="edit-vehicle-file-input"
                      />
                      <label
                        htmlFor="edit-vehicle-file-input"
                        className="btn btn-secondary btn-sm"
                        style={{ cursor: 'pointer', padding: '3px 10px', fontSize: '0.74rem', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
                      >
                        <ImageIcon size={12} />
                        {editingVehicle.imageUrl || editingVehicle.photoUrl || editImagePreview ? 'Replace Image' : 'Add Image'}
                      </label>
                      {(editingVehicle.imageUrl || editingVehicle.photoUrl || editImagePreview) && !editRemoveImage && (
                        <button
                          type="button"
                          onClick={handleRemoveEditImage}
                          className="btn btn-danger btn-sm"
                          style={{ padding: '3px 10px', fontSize: '0.74rem' }}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {editImageValidationError && (
                  <div style={{ color: '#fb7185', fontSize: '0.78rem', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <AlertTriangle size={14} style={{ shrink: 0 }} />
                    <span>{editImageValidationError} (Vehicle will save without changing image)</span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setEditingVehicle(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* State Machine Transition Modal */}
      {selectedVehicleForState && (
        <div className="modal-overlay" onClick={() => setSelectedVehicleForState(null)}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ padding: '28px', maxWidth: '480px' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '6px', color: '#ffffff' }}>Vehicle State Transition</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>
              Vehicle: <strong>{selectedVehicleForState.make} {selectedVehicleForState.model} ({selectedVehicleForState.licensePlate})</strong>
            </p>

            <div style={{ background: 'rgba(15,23,42,0.7)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '16px', fontSize: '0.85rem' }}>
              Current State: <span className={`badge ${getBadgeClass(selectedVehicleForState.status)}`}>{selectedVehicleForState.status}</span>
            </div>

            <form onSubmit={handleTransitionState}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Select Target State
                </label>
                <select className="input-field" value={targetStatus} onChange={e => setTargetStatus(e.target.value)}>
                  <option value="AVAILABLE">AVAILABLE (Ready for rental)</option>
                  <option value="RESERVED">RESERVED (Hold for booking)</option>
                  <option value="IN_USE">IN_USE (Picked up by customer)</option>
                  <option value="IN_MAINTENANCE">IN_MAINTENANCE (Routine/Repair Service)</option>
                  <option value="OUT_OF_SERVICE">OUT_OF_SERVICE (Decommissioned)</option>
                </select>
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>
                  Reason / Notes
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Routine brake inspection completed"
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedVehicleForState(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
                  Apply State Transition
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Daily Rate Modal */}
      {selectedVehicleForRateEdit && (
        <div className="modal-overlay" onClick={() => setSelectedVehicleForRateEdit(null)}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ padding: '28px', maxWidth: '440px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>Edit Tariff / Day</h3>
              <button onClick={() => setSelectedVehicleForRateEdit(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '16px' }}>
              Updating daily rate for <strong>{selectedVehicleForRateEdit.make} {selectedVehicleForRateEdit.model}</strong> ({selectedVehicleForRateEdit.licensePlate}).
            </p>

            {rateModalError && (
              <div style={{ background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244, 63, 94, 0.4)', color: '#fb7185', padding: '10px 14px', borderRadius: 'var(--radius-sm)', marginBottom: '14px', fontSize: '0.85rem' }}>
                ⚠ {rateModalError}
              </div>
            )}

            <form onSubmit={handleSaveRateChange}>
              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '6px' }}>
                  New Rate / Day (₹)
                </label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', fontWeight: 700, color: 'var(--accent-emerald)' }}>₹</span>
                  <input
                    type="number"
                    step="50"
                    min="1"
                    className="input-field"
                    style={{ paddingLeft: '28px', fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-emerald)' }}
                    value={newDailyRateInput}
                    onChange={e => setNewDailyRateInput(e.target.value)}
                    required
                    autoFocus
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedVehicleForRateEdit(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }}>
                  Save Rate Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Return Modal (Inline) */}
      {selectedBookingForReturnInline && (
        <div className="modal-overlay" onClick={() => setSelectedBookingForReturnInline(null)}>
          <div className="glass-panel modal-content" onClick={e => e.stopPropagation()} style={{ padding: '28px', maxWidth: '480px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff' }}>Record Vehicle Return</h3>
              <button onClick={() => setSelectedBookingForReturnInline(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                <X size={20} />
              </button>
            </div>

            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '16px' }}>
              Booking ID: <strong style={{ color: 'var(--accent-cyan)' }}>{selectedBookingForReturnInline.id}</strong> ({selectedBookingForReturnInline.vehicleInfo})
            </p>

            <form onSubmit={handleExecuteReturn}>
              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  End Odometer Reading (km)
                </label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="e.g. 15450"
                  value={returnOdometer}
                  onChange={e => setReturnOdometer(e.target.value)}
                  required
                />
              </div>

              <div style={{ marginBottom: '14px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  Damage / Repair Fee (₹) — Enter 0 if clean
                </label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="0"
                  value={returnDamageFee}
                  onChange={e => setReturnDamageFee(e.target.value)}
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  Inspection Notes
                </label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Returned on time, clean interior, full fuel tank"
                  value={returnNotes}
                  onChange={e => setReturnNotes(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedBookingForReturnInline(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" style={{ flex: 2 }} disabled={isProcessingReturn}>
                  {isProcessingReturn ? 'Processing...' : 'Complete Return Audit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Customer Account Modal */}
      <AdminCustomerModal
        show={showAddCustomerModal}
        onClose={() => setShowAddCustomerModal(false)}
        custModalError={custModalError}
        handleCreateCustomer={handleCreateCustomer}
        newCustName={newCustName}
        setNewCustName={setNewCustName}
        newCustEmail={newCustEmail}
        setNewCustEmail={setNewCustEmail}
        newCustPhone={newCustPhone}
        setNewCustPhone={setNewCustPhone}
        newCustPassword={newCustPassword}
        setNewCustPassword={setNewCustPassword}
        custModalLoading={custModalLoading}
      />

    </div>
  );
}
