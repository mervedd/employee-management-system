import React, { useState, useEffect } from 'react';
import { FiUserPlus, FiEdit3, FiSave, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const STATIC_DEPARTMENTS = [
  {
    name: 'Yazılım Geliştirme',
    positions: ['Java Developer', 'Full Stack Developer', 'Frontend Developer', 'React Developer']
  },
  {
    name: 'İnsan Kaynakları',
    positions: ['HR Specialist', 'İşe Alım Uzmanı', 'IK Müdürü']
  },
  {
    name: 'Bilgi Teknolojileri',
    positions: ['Sistem Yöneticisi', 'Ağ Uzmanı', 'Siber Güvenlik Analisti']
  },
  {
    name: 'Finans',
    positions: ['Muhasebe Uzmanı', 'Finansal Analist', 'Bütçe Planlama Uzmanı']
  }
];

const EmployeeForm = ({ onEmployeeAdded, selectedEmployee, onClose }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    department: '',
    position: '',
    hireDate: '',
    salaryType: '',
    salary: '',
    iban: '',
    status: 'Aktif'
  });

  const [departments, setDepartments] = useState(STATIC_DEPARTMENTS);
  const [availablePositions, setAvailablePositions] = useState([]);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');

  // Backend'den Departmanları Çek (Yoksa Statik Kullan)
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await fetch('http://localhost:9090/api/v1/employees/departments');
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) setDepartments(data);
        }
      } catch (err) {
        console.log('Backend kapalı veya ulaşılamıyor, sabit liste kullanılıyor.');
      }
    };
    fetchDepartments();
  }, []);

  // Form Verilerini Yükle
  useEffect(() => {
    if (selectedEmployee) {
      setFormData({
        firstName: selectedEmployee.firstName || '',
        lastName: selectedEmployee.lastName || '',
        email: selectedEmployee.email || '',
        department: selectedEmployee.department || '',
        position: selectedEmployee.position || '',
        hireDate: selectedEmployee.hireDate ? selectedEmployee.hireDate.split('T')[0] : '',
        salaryType: selectedEmployee.salaryType || '',
        salary: selectedEmployee.salary || '',
        iban: selectedEmployee.iban || '',
        status: selectedEmployee.status || 'Aktif'
      });
    } else {
      clearForm();
    }
    setErrors({});
  }, [selectedEmployee]);

  // Departmana Göre Pozisyonları Güncelle
  useEffect(() => {
    if (formData.department) {
      const selectedDeptObj = departments.find((d) => d.name === formData.department);
      setAvailablePositions(selectedDeptObj ? selectedDeptObj.positions || [] : []);
    } else {
      setAvailablePositions([]);
    }
  }, [formData.department, departments]);

  const clearForm = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      department: '',
      position: '',
      hireDate: '',
      salaryType: '',
      salary: '',
      iban: '',
      status: 'Aktif'
    });
    setAvailablePositions([]);
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'department') {
      setFormData((prev) => ({ ...prev, department: value, position: '' }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.firstName?.trim()) newErrors.firstName = 'Ad alanı boş bırakılamaz.';
    if (!formData.lastName?.trim()) newErrors.lastName = 'Soyad alanı boş bırakılamaz.';
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email?.trim() || !emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Geçerli bir e-posta adresi giriniz.';
    }

    if (!formData.department) newErrors.department = 'Departman seçiniz.';
    if (!formData.position) newErrors.position = 'Pozisyon seçiniz.';
    if (!formData.salary || Number(formData.salary) <= 0) newErrors.salary = 'Maaş pozitif olmalıdır.';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    if (!validateForm()) {
      setMessage('❌ Lütfen formdaki hataları düzeltiniz.');
      return;
    }

    const isEditMode = !!selectedEmployee;
    const url = isEditMode 
      ? `http://localhost:9090/api/v1/employees/${selectedEmployee.id}` 
      : 'http://localhost:9090/api/v1/employees';
    
    const method = isEditMode ? 'PUT' : 'POST';

    try {
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setMessage(isEditMode ? '🎉 Personel güncellendi!' : '🎉 Personel eklendi!');
        setTimeout(() => {
          clearForm();
          if (onEmployeeAdded) onEmployeeAdded();
          if (onClose) onClose();
        }, 1000);
      } else {
        setMessage('❌ Kayıt sırasında hata oluştu.');
      }
    } catch (error) {
      console.error('API Hatası:', error);
      setMessage('❌ Sunucuya bağlanılamadı. Veritabanının çalıştığından emin olun!');
    }
  };

  return (
    <div className="card" style={{ margin: 0, border: 'none', boxShadow: 'none' }}>
      <h3 className="card-title">
        {selectedEmployee ? (
          <><FiEdit3 style={{ color: 'var(--warning)' }} /> Personel Düzenle</>
        ) : (
          <><FiUserPlus style={{ color: 'var(--primary)' }} /> Yeni Personel Ekle</>
        )}
      </h3>

      {message && (
        <div style={{
          padding: '10px 14px',
          borderRadius: '8px',
          marginBottom: '16px',
          fontSize: '0.85rem',
          fontWeight: '600',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: message.includes('🎉') ? '#ecfdf5' : '#fef2f2',
          color: message.includes('🎉') ? '#047857' : '#b91c1c',
          border: `1px solid ${message.includes('🎉') ? '#a7f3d0' : '#fecaca'}`
        }}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          {/* ADI */}
          <div className="form-group">
            <label>Adı *</label>
            <input 
              type="text" 
              name="firstName" 
              value={formData.firstName} 
              onChange={handleChange} 
              className={`form-control ${errors.firstName ? 'input-error' : ''}`}
            />
            {errors.firstName && <span className="error-text">{errors.firstName}</span>}
          </div>

          {/* SOYADI */}
          <div className="form-group">
            <label>Soyadı *</label>
            <input 
              type="text" 
              name="lastName" 
              value={formData.lastName} 
              onChange={handleChange} 
              className={`form-control ${errors.lastName ? 'input-error' : ''}`}
            />
            {errors.lastName && <span className="error-text">{errors.lastName}</span>}
          </div>

          {/* E-POSTA */}
          <div className="form-group form-group-full">
            <label>E-Posta *</label>
            <input 
              type="email" 
              name="email" 
              value={formData.email} 
              onChange={handleChange} 
              className={`form-control ${errors.email ? 'input-error' : ''}`}
            />
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          {/* DEPARTMAN DROPDOWN (SERBEST METİN KALDIRILDI) */}
          <div className="form-group">
            <label>Departman *</label>
            <select 
              name="department" 
              value={formData.department} 
              onChange={handleChange} 
              className={`form-control ${errors.department ? 'input-error' : ''}`}
            >
              <option value="">Departman Seçiniz</option>
              {departments.map((dept, idx) => (
                <option key={idx} value={dept.name}>{dept.name}</option>
              ))}
            </select>
            {errors.department && <span className="error-text">{errors.department}</span>}
          </div>

          {/* POZİSYON DROPDOWN (BAĞIMLI & SERBEST METİN KALDIRILDI) */}
          <div className="form-group">
            <label>Pozisyon *</label>
            <select 
              name="position" 
              value={formData.position} 
              onChange={handleChange} 
              className={`form-control ${errors.position ? 'input-error' : ''}`}
              disabled={!formData.department}
            >
              <option value="">
                {formData.department ? 'Pozisyon Seçiniz' : 'Önce Departman Seçiniz'}
              </option>
              {availablePositions.map((pos, idx) => (
                <option key={idx} value={pos}>{pos}</option>
              ))}
            </select>
            {errors.position && <span className="error-text">{errors.position}</span>}
          </div>

          {/* GİRİŞ TARİHİ */}
          <div className="form-group">
            <label>Giriş Tarihi</label>
            <input type="date" name="hireDate" value={formData.hireDate} onChange={handleChange} className="form-control" />
          </div>

          {/* MAAŞ TİPİ */}
          <div className="form-group">
            <label>Maaş Tipi</label>
            <select name="salaryType" value={formData.salaryType} onChange={handleChange} className="form-control">
              <option value="">Seçiniz</option>
              <option value="NET">Net</option>
              <option value="BRUT">Brüt</option>
            </select>
          </div>

          {/* MAAŞ */}
          <div className="form-group">
            <label>Maaş *</label>
            <input 
              type="number" 
              name="salary" 
              value={formData.salary} 
              onChange={handleChange} 
              className={`form-control ${errors.salary ? 'input-error' : ''}`}
            />
            {errors.salary && <span className="error-text">{errors.salary}</span>}
          </div>

          {/* DURUM */}
          <div className="form-group">
            <label>Durum *</label>
            <select name="status" value={formData.status} onChange={handleChange} className="form-control">
              <option value="Aktif">Aktif</option>
              <option value="Pasif">Pasif</option>
            </select>
          </div>

          {/* IBAN */}
          <div className="form-group form-group-full">
            <label>IBAN Numarası</label>
            <input type="text" name="iban" value={formData.iban} onChange={handleChange} className="form-control" />
          </div>
        </div>

        {/* BUTONLAR */}
        <div style={{ marginTop: '20px', display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
          {onClose && (
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              İptal
            </button>
          )}
          <button type="submit" className={`btn ${selectedEmployee ? 'btn-warning' : 'btn-primary'}`}>
            <FiSave /> {selectedEmployee ? 'Değişiklikleri Kaydet' : 'Personeli Kaydet'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;