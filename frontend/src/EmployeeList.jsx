import React, { useState, useEffect } from 'react';
import { 
  FiSearch, FiFilter, FiEye, FiEdit2, FiTrash2, 
  FiChevronLeft, FiChevronRight, FiUsers, FiXCircle, FiCheck, FiX,
  FiShield, FiLogOut
} from 'react-icons/fi';

// Backend bağlantısı olmaması durumunda kullanılacak yedek veri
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
  }
];

function EmployeeList({ onEditClick, onEmployeeDeleted, onOpenAdmin }) {
  const [employees, setEmployees] = useState([]);
  const [error, setError] = useState(null);

  const [currentPage, setCurrentPage] = useState(0); 
  const [pageSize, setPageSize] = useState(5); 
  const [totalPages, setTotalPages] = useState(0); 
  const [totalElements, setTotalElements] = useState(0); 

  const [searchKeyword, setSearchKeyword] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedPosition, setSelectedPosition] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Departman ve pozisyon seçenekleri state'leri
  const [departments, setDepartments] = useState(STATIC_DEPARTMENTS);
  const [availablePositions, setAvailablePositions] = useState([]);

  const [selectedId, setSelectedId] = useState(null);
  const [detailEmployee, setDetailEmployee] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState(null);

  // LocalStorage'dan Yetki ve Kullanıcı Bilgilerini Çek
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');
  const userEmail = localStorage.getItem('userEmail');

  // Ortak Header Hazırlığı (Korumalı Endpoint'ler İçin)
  const authHeaders = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };

  // Departmanları Backend'den Çek
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await fetch('http://localhost:9090/api/v1/employees/departments', {
          headers: authHeaders
        });
        if (response.ok) {
          const data = await response.json();
          if (data && data.length > 0) setDepartments(data);
        }
      } catch (err) {
        console.log('Departman API isteği başarısız, sabit liste kullanılıyor.');
      }
    };
    fetchDepartments();
  }, []);

  const fetchPaginatedEmployees = (page = currentPage, size = pageSize) => {
    fetch(`http://localhost:9090/api/v1/employees/page?page=${page}&size=${size}`, {
      headers: authHeaders
    })
      .then((response) => {
        if (!response.ok) throw new Error('Sayfalı veriler çekilirken hata oluştu!');
        return response.json();
      })
      .then((data) => {
        setEmployees(data.content || []);
        setTotalPages(data.totalPages || 0);
        setTotalElements(data.totalElements || 0);
        setCurrentPage(data.number || 0);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    fetchPaginatedEmployees(0, pageSize);
  }, [pageSize]);

  const handlePageChange = (newPage) => {
    if (newPage < 0 || newPage >= totalPages) return;
    setCurrentPage(newPage);
    fetchPaginatedEmployees(newPage, pageSize);
  };

  const handlePageSizeChange = (e) => {
    const newSize = parseInt(e.target.value, 10);
    setPageSize(newSize);
    setCurrentPage(0);
    fetchPaginatedEmployees(0, newSize);
  };

  // Filtreleme fonksiyonu (Departman, Pozisyon ve Durum)
  const applyFilters = (dept, pos, statusVal) => {
    setSearchKeyword('');

    if ((!dept || dept === '') && (!pos || pos === '') && (!statusVal || statusVal === '')) {
      fetchPaginatedEmployees(0, pageSize);
      return;
    }

    const queryParams = new URLSearchParams();
    if (dept) queryParams.append('department', dept);
    if (pos) queryParams.append('position', pos);
    if (statusVal) queryParams.append('status', statusVal);

    fetch(`http://localhost:9090/api/v1/employees/filter?${queryParams.toString()}`, {
      headers: authHeaders
    })
      .then((response) => {
        if (!response.ok) throw new Error('Filtrelenmiş veriler alınamadı!');
        return response.json();
      })
      .then((data) => {
        setEmployees(data);
        setTotalPages(1);
      })
      .catch((err) => setError(err.message));
  };

  const handleDepartmentChange = (e) => {
    const value = e.target.value;
    setSelectedDepartment(value);
    setSelectedPosition('');

    if (value) {
      const selectedDeptObj = departments.find((d) => d.name === value);
      setAvailablePositions(selectedDeptObj ? selectedDeptObj.positions || [] : []);
    } else {
      setAvailablePositions([]);
    }

    applyFilters(value, '', selectedStatus);
  };

  const handlePositionChange = (e) => {
    const value = e.target.value;
    setSelectedPosition(value);
    applyFilters(selectedDepartment, value, selectedStatus);
  };

  const handleStatusChange = (e) => {
    const value = e.target.value;
    setSelectedStatus(value);
    applyFilters(selectedDepartment, selectedPosition, value);
  };

  const handleResetFilters = () => {
    setSelectedDepartment('');
    setSelectedPosition('');
    setSelectedStatus('');
    setSearchKeyword('');
    setAvailablePositions([]);
    fetchPaginatedEmployees(0, pageSize);
  };

  const handleSearchChange = (e) => {
    const keyword = e.target.value;
    setSearchKeyword(keyword);
    setSelectedDepartment('');
    setSelectedPosition('');
    setSelectedStatus('');

    if (keyword.trim() === '') {
      fetchPaginatedEmployees(0, pageSize);
      return;
    }

    fetch(`http://localhost:9090/api/v1/employees/search?keyword=${encodeURIComponent(keyword)}`, {
      headers: authHeaders
    })
      .then((response) => {
        if (!response.ok) throw new Error('Arama sonuçları alınamadı!');
        return response.json();
      })
      .then((data) => {
        setEmployees(data);
        setTotalPages(1);
      })
      .catch((err) => setError(err.message));
  };

  const handleDetailClick = async (id) => {
    setSelectedId(id);
    setLoadingDetail(true);
    setDetailError(null);
    setDetailEmployee(null);

    try {
      const response = await fetch(`http://localhost:9090/api/v1/employees/${id}`, {
        headers: authHeaders
      });
      if (!response.ok) throw new Error('Personel detayları alınamadı!');
      const data = await response.json();
      setDetailEmployee(data);
    } catch (err) {
      setDetailError(err.message);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleDeleteClick = async (id, firstName, lastName) => {
    const confirmDelete = window.confirm(`"${firstName} ${lastName}" isimli personeli silmek istediğinize emin misiniz?`);
    if (!confirmDelete) return;

    try {
      const response = await fetch(`http://localhost:9090/api/v1/employees/${id}`, { 
        method: 'DELETE',
        headers: authHeaders
      });
      if (response.ok) {
        alert('🎉 Personel başarıyla silindi!');
        fetchPaginatedEmployees(currentPage, pageSize);
        if (onEmployeeDeleted) onEmployeeDeleted();
      } else {
        setError('❌ Personel silinirken hata oluştu.');
      }
    } catch (err) {
      setError('❌ Sunucuya bağlanılamadı.');
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.reload();
  };

  return (
    <div className="card">
      {/* ÜST BAŞLIK VE KULLANICI / YETKİ BARI */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        paddingBottom: '12px',
        borderBottom: '1px solid var(--border-color)',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <h3 className="card-title" style={{ margin: 0 }}>
          <FiUsers style={{ color: 'var(--primary)' }} /> Personel Listeleme Paneli
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {userEmail && (
            <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)', fontWeight: '500' }}>
              👤 {userEmail}
            </span>
          )}

          {/* SADECE ROLE_ADMIN KULLANICILARINDA GÖRÜNÜR */}
          {userRole === 'ROLE_ADMIN' && (
            <button 
              className="btn btn-primary btn-sm" 
              onClick={onOpenAdmin}
              style={{ backgroundColor: '#4f46e5', borderColor: '#4f46e5' }}
            >
              <FiShield /> Admin Paneli
            </button>
          )}

          <button className="btn btn-danger btn-sm" onClick={handleLogout}>
            <FiLogOut /> Çıkış Yap
          </button>
        </div>
      </div>

      {/* ARAMA VE FİLTRELEME PANELSİ */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: '12px',
        marginBottom: '20px',
        padding: '16px',
        backgroundColor: '#f8fafc',
        borderRadius: '8px',
        border: '1px solid var(--border-color)'
      }}>
        {/* Arama */}
        <div>
          <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
            <FiSearch style={{ verticalAlign: 'middle', marginRight: '4px' }} /> Arama
          </label>
          <input 
            type="text" 
            className="form-control"
            placeholder="İsim veya soyisim ile..." 
            value={searchKeyword}
            onChange={handleSearchChange}
          />
        </div>

        {/* Departman Filtresi */}
        <div>
          <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
            <FiFilter style={{ verticalAlign: 'middle', marginRight: '4px' }} /> Departman
          </label>
          <select className="form-control" value={selectedDepartment} onChange={handleDepartmentChange}>
            <option value="">Tüm Departmanlar</option>
            {departments.map((dept, idx) => (
              <option key={idx} value={dept.name}>{dept.name}</option>
            ))}
          </select>
        </div>

        {/* Pozisyon Filtresi (Bağımlı) */}
        <div>
          <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
            Pozisyon
          </label>
          <select 
            className="form-control" 
            value={selectedPosition} 
            onChange={handlePositionChange}
            disabled={!selectedDepartment}
          >
            <option value="">{selectedDepartment ? 'Tüm Pozisyonlar' : 'Önce Departman Seçiniz'}</option>
            {availablePositions.map((pos, idx) => (
              <option key={idx} value={pos}>{pos}</option>
            ))}
          </select>
        </div>

        {/* Durum Filtresi */}
        <div>
          <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-muted)', display: 'block', marginBottom: '4px' }}>
            Durum
          </label>
          <select className="form-control" value={selectedStatus} onChange={handleStatusChange}>
            <option value="">Tüm Durumlar</option>
            <option value="Aktif">Aktif</option>
            <option value="Pasif">Pasif</option>
          </select>
        </div>

        {/* Temizle Butonu */}
        <div style={{ display: 'flex', alignItems: 'flex-end' }}>
          <button className="btn btn-secondary btn-sm" onClick={handleResetFilters} style={{ width: '100%', height: '38px' }}>
            <FiXCircle /> Temizle
          </button>
        </div>
      </div>

      {error && <p style={{ color: 'var(--danger)', fontWeight: 'bold' }}>Hata: {error}</p>}

      {/* TABLO */}
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Adı Soyadı</th>
              <th>E-Posta</th>
              <th>Departman</th>
              <th>Pozisyon</th>
              <th>Durum</th>
              <th style={{ textAlign: 'center' }}>İşlemler</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp) => (
              <tr key={emp.id}>
                <td><strong>#{emp.id}</strong></td>
                <td><strong>{emp.firstName} {emp.lastName}</strong></td>
                <td style={{ color: 'var(--text-muted)' }}>{emp.email || '-'}</td>
                <td>{emp.department}</td>
                <td>{emp.position}</td>
                <td>
                  <span className={`badge ${emp.status === 'Aktif' || emp.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                    {emp.status === 'Aktif' || emp.status === 'ACTIVE' ? <><FiCheck /> Aktif</> : <><FiX /> Pasif</>}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '6px', justifyContent: 'center' }}>
                    <button className="btn btn-info btn-sm" onClick={() => handleDetailClick(emp.id)}>
                      <FiEye /> Detay
                    </button>
                    <button className="btn btn-warning btn-sm" onClick={() => onEditClick(emp)}>
                      <FiEdit2 /> Düzenle
                    </button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDeleteClick(emp.id, emp.firstName, emp.lastName)}>
                      <FiTrash2 /> Sil
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {employees.length === 0 && !error && (
        <p style={{ textAlign: 'center', marginTop: '20px', color: 'var(--text-muted)' }}>Kayıtlı personel bulunamadı.</p>
      )}

      {/* SAYFALAMA */}
      {!searchKeyword && !selectedDepartment && !selectedStatus && (
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '20px',
          paddingTop: '16px',
          borderTop: '1px solid var(--border-color)',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            <span>Sayfa Başına Kayıt:</span>
            <select className="form-control" value={pageSize} onChange={handlePageSizeChange} style={{ width: '80px', padding: '4px 8px' }}>
              <option value={2}>2</option>
              <option value={5}>5</option>
              <option value={10}>10</option>
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 0}>
              <FiChevronLeft /> Önceki
            </button>
            <span style={{ fontSize: '0.875rem', fontWeight: '600' }}>
              Sayfa {currentPage + 1} / {totalPages || 1} <span style={{ color: 'var(--text-muted)', fontWeight: '400' }}>(Toplam {totalElements} Kayıt)</span>
            </span>
            <button className="btn btn-secondary btn-sm" onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage >= totalPages - 1}>
              Sonraki <FiChevronRight />
            </button>
          </div>
        </div>
      )}

      {/* DETAY MODAL */}
      {selectedId && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="card-title" style={{ marginTop: 0 }}>
              <FiEye style={{ color: 'var(--info)' }} /> Personel Detay Bilgileri
            </h3>

            {loadingDetail && <p style={{ color: 'var(--primary)', fontWeight: 'bold' }}>Bilgiler yükleniyor...</p>}
            {detailError && <p style={{ color: 'var(--danger)' }}>Hata: {detailError}</p>}

            {detailEmployee && (
              <div style={{ lineHeight: '2', fontSize: '0.95rem' }}>
                <div><strong>ID:</strong> #{detailEmployee.id}</div>
                <div><strong>Ad Soyad:</strong> {detailEmployee.firstName} {detailEmployee.lastName}</div>
                <div><strong>E-Posta:</strong> {detailEmployee.email || 'Belirtilmemiş'}</div>
                <div><strong>Departman:</strong> {detailEmployee.department}</div>
                <div><strong>Pozisyon / Unvan:</strong> {detailEmployee.position}</div>
                <div><strong>İşe Giriş Tarihi:</strong> {detailEmployee.hireDate || 'Belirtilmemiş'}</div>
                <div><strong>Maaş Tipi:</strong> {detailEmployee.salaryType || 'Belirtilmemiş'}</div>
                <div><strong>Maaş Miktarı:</strong> {detailEmployee.salary ? `${detailEmployee.salary} TL` : 'Belirtilmemiş'}</div>
                <div><strong>IBAN Numarası:</strong> {detailEmployee.iban || 'Belirtilmemiş'}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <strong>Durum:</strong> 
                  <span className={`badge ${detailEmployee.status === 'Aktif' || detailEmployee.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>
                    {detailEmployee.status === 'Aktif' || detailEmployee.status === 'ACTIVE' ? 'Aktif' : 'Pasif'}
                  </span>
                </div>
              </div>
            )}

            <div style={{ marginTop: '24px', textAlign: 'right' }}>
              <button className="btn btn-secondary" onClick={() => { setSelectedId(null); setDetailEmployee(null); }}>
                Kapat (Listeye Dön)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EmployeeList;