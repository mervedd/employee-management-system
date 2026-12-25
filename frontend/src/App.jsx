import React, { useState, useEffect } from "react";
import "./App.css";

const DEPARTMENTS_DATA = [
  {
    name: "Yazılım Geliştirme",
    positions: ["Java Developer", "Full Stack Developer", "Frontend Developer", "React Developer"]
  },
  {
    name: "İnsan Kaynakları",
    positions: ["HR Specialist", "İşe Alım Uzmanı", "IK Müdürü"]
  },
  {
    name: "Bilgi Teknolojileri",
    positions: ["Sistem Yöneticisi", "Ağ Uzmanı", "Siber Güvenlik Analisti"]
  },
  {
    name: "Finans",
    positions: ["Muhasebe Uzmanı", "Finansal Analist", "Bütçe Planlama Uzmanı"]
  }
];

// --- 📝 KULLANICI KAYIT (REGISTER) BİLEŞENİ ---
function RegisterScreen({ onSwitchToLogin, onSuccessRegister }) {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const { firstName, lastName, email, password, confirmPassword } = formData;

    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMessage("Lütfen tüm alanları doldurunuz.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMessage("Lütfen geçerli bir e-posta adresi giriniz.");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Şifreniz en az 6 karakter olmalıdır.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Şifreler birbiriyle eşleşmiyor!");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:9090/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          email: email.trim(),
          password: password
        })
      });

      const data = await res.json();

      if (res.ok) {
        onSuccessRegister("🎉 Kayıt başarılı! Lütfen giriş yapınız.");
      } else {
        setErrorMessage(data.message || "Kayıt sırasında bir hata oluştu.");
      }
    } catch (err) {
      console.error("Register API Hatası:", err);
      setErrorMessage("Sunucuya bağlanılamadı. Backend'in çalıştığından emin olun.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={authStyles.container}>
      <div style={authStyles.card}>
        <h2 style={authStyles.title}>👥 Personel Yönetim Sistemi</h2>
        <h4 style={authStyles.subtitle}>Yeni Hesap Oluştur</h4>

        {errorMessage && <div style={authStyles.errorAlert}>{errorMessage}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ display: "flex", gap: "10px" }}>
            <div style={{ ...authStyles.formGroup, flex: 1 }}>
              <label style={authStyles.label}>Ad</label>
              <input
                type="text"
                name="firstName"
                className="form-control"
                placeholder="Adınız"
                value={formData.firstName}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
            <div style={{ ...authStyles.formGroup, flex: 1 }}>
              <label style={authStyles.label}>Soyad</label>
              <input
                type="text"
                name="lastName"
                className="form-control"
                placeholder="Soyadınız"
                value={formData.lastName}
                onChange={handleChange}
                disabled={loading}
              />
            </div>
          </div>

          <div style={authStyles.formGroup}>
            <label style={authStyles.label}>E-Posta Adresi</label>
            <input
              type="email"
              name="email"
              className="form-control"
              placeholder="ornek@sirket.com"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div style={authStyles.formGroup}>
            <label style={authStyles.label}>Şifre</label>
            <input
              type="password"
              name="password"
              className="form-control"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <div style={authStyles.formGroup}>
            <label style={authStyles.label}>Şifre Tekrar</label>
            <input
              type="password"
              name="confirmPassword"
              className="form-control"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={authStyles.button} disabled={loading}>
            {loading ? "Kaydediliyor..." : "Kayıt Ol"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "16px", fontSize: "0.88rem" }}>
          Zaten bir hesabınız var mı?{" "}
          <span style={authStyles.link} onClick={onSwitchToLogin}>
            Giriş Yap
          </span>
        </div>
      </div>
    </div>
  );
}

// --- 🔐 KULLANICI GİRİŞ (LOGIN) BİLEŞENİ ---
function LoginScreen({ onLoginSuccess, onSwitchToRegister, successInfoMessage }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (!email.trim() || !password.trim()) {
      setErrorMessage("Lütfen e-posta ve şifre alanlarını doldurunuz.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMessage("Lütfen geçerli bir e-posta adresi giriniz.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("http://localhost:9090/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password })
      });

      const data = await res.json();

      if (res.ok) {
        // JWT Token, Kullanıcı verisi ve ROL saklanır
        localStorage.setItem("token", data.token);
        localStorage.setItem("userRole", data.role || "ROLE_USER");
        localStorage.setItem("userSession", JSON.stringify(data));
        onLoginSuccess(data);
      } else {
        setErrorMessage(data.message || "Giriş başarısız. Bilgilerinizi kontrol ediniz.");
      }
    } catch (err) {
      console.error("Login API Hatası:", err);
      setErrorMessage("Sunucuya bağlanılamadı. Backend'in çalıştığından emin olun.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={authStyles.container}>
      <div style={authStyles.card}>
        <h2 style={authStyles.title}>👥 Personel Yönetim Sistemi</h2>
        <h4 style={authStyles.subtitle}>Kullanıcı Girişi</h4>

        {successInfoMessage && <div style={authStyles.successAlert}>{successInfoMessage}</div>}
        {errorMessage && <div style={authStyles.errorAlert}>{errorMessage}</div>}

        <form onSubmit={handleSubmit}>
          <div style={authStyles.formGroup}>
            <label style={authStyles.label}>E-Posta Adresi</label>
            <input
              type="email"
              className="form-control"
              placeholder="örnek@sirket.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          <div style={authStyles.formGroup}>
            <label style={authStyles.label}>Şifre</label>
            <input
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={authStyles.button} disabled={loading}>
            {loading ? "Giriş Yapılıyor..." : "Giriş Yap"}
          </button>
        </form>

        <div style={{ textAlign: "center", marginTop: "16px", fontSize: "0.88rem" }}>
          Hesabınız yok mu?{" "}
          <span style={authStyles.link} onClick={onSwitchToRegister}>
            Kayıt Ol
          </span>
        </div>
      </div>
    </div>
  );
}

// Auth Stilleri
const authStyles = {
  container: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: "100vh",
    backgroundColor: "#f1f5f9",
    fontFamily: "Inter, sans-serif"
  },
  card: {
    width: "100%",
    maxWidth: "420px",
    padding: "32px",
    borderRadius: "12px",
    backgroundColor: "#ffffff",
    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
    border: "1px solid #e2e8f0"
  },
  title: {
    textAlign: "center",
    color: "#0f172a",
    fontSize: "1.35rem",
    fontWeight: "700",
    marginBottom: "6px"
  },
  subtitle: {
    textAlign: "center",
    color: "#64748b",
    fontSize: "0.95rem",
    fontWeight: "500",
    marginBottom: "24px"
  },
  formGroup: {
    marginBottom: "16px"
  },
  label: {
    display: "block",
    marginBottom: "6px",
    fontWeight: "600",
    color: "#334155",
    fontSize: "0.88rem"
  },
  button: {
    width: "100%",
    padding: "10px",
    fontSize: "0.95rem",
    fontWeight: "600",
    marginTop: "10px",
    borderRadius: "6px"
  },
  errorAlert: {
    backgroundColor: "#fef2f2",
    color: "#991b1b",
    padding: "10px 12px",
    borderRadius: "6px",
    marginBottom: "16px",
    textAlign: "center",
    fontSize: "0.85rem",
    border: "1px solid #fecaca"
  },
  successAlert: {
    backgroundColor: "#f0fdf4",
    color: "#166534",
    padding: "10px 12px",
    borderRadius: "6px",
    marginBottom: "16px",
    textAlign: "center",
    fontSize: "0.85rem",
    border: "1px solid #bbf7d0"
  },
  link: {
    color: "#2563eb",
    fontWeight: "600",
    cursor: "pointer",
    textDecoration: "underline"
  }
};

// --- 🏢 ANA UYGULAMA BİLEŞENİ ---
export default function App() {
  const [authView, setAuthView] = useState("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [successInfoMessage, setSuccessInfoMessage] = useState("");
  const [isAdminView, setIsAdminView] = useState(false); // Admin Paneli görünümü için state

  const [personeller, setPersoneller] = useState([]);
  const [departments, setDepartments] = useState(DEPARTMENTS_DATA);
  const [availablePositions, setAvailablePositions] = useState([]);

  // --- FİLTRELEME VE ARAMA STATE'LERİ ---
  const [searchTerm, setSearchTerm] = useState("");
  const [filterDepartment, setFilterDepartment] = useState("");
  const [filterPosition, setFilterPosition] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  const [filterAvailablePositions, setFilterAvailablePositions] = useState([]);

  // --- SIRALAMA (SORTING) STATE'LERİ ---
  const [sortBy, setSortBy] = useState("id");
  const [sortDirection, setSortDirection] = useState("ASC");

  // --- 📄 SAYFALAMA (PAGINATION) STATE'LERİ ---
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const [selectedPersonel, setSelectedPersonel] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    department: "",
    position: "",
    hireDate: "",
    salaryType: "NET",
    salary: "",
    status: "Aktif",
    iban: ""
  });

  // Logout İşlemi
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userRole");
    localStorage.removeItem("userSession");
    setUser(null);
    setIsLoggedIn(false);
    setIsAdminView(false);
    setAuthView("login");
  };

  // JWT Header Oluşturucu
  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      "Content-Type": "application/json",
      "Authorization": token ? `Bearer ${token}` : ""
    };
  };

  // 401 Kontrolü
  const handleUnauthorized = (res) => {
    if (res.status === 401) {
      alert("⚠️ Oturumunuzun süresi doldu veya yetkisiz erişim. Lütfen tekrar giriş yapınız.");
      handleLogout();
      return true;
    }
    return false;
  };

  // Sayfa yüklendiğinde oturum kontrolü
  useEffect(() => {
    const savedUser = localStorage.getItem("userSession");
    const token = localStorage.getItem("token");

    if (savedUser && token) {
      try {
        const parsedUser = JSON.parse(savedUser);
        setUser(parsedUser);
        setIsLoggedIn(true);
      } catch (err) {
        handleLogout();
      }
    }
  }, []);

  // Personel Listesini Çek
  const fetchEmployees = async () => {
    try {
      const url = `http://localhost:9090/api/v1/employees/sort?sortBy=${sortBy || "id"}&sortDirection=${sortDirection || "ASC"}`;
      const res = await fetch(url, {
        method: "GET",
        headers: getAuthHeaders()
      });

      if (handleUnauthorized(res)) return;

      if (res.ok) {
        const data = await res.json();
        setPersoneller(data);
      } else {
        console.error("Backend yanıt vermedi.");
      }
    } catch (err) {
      console.error("API Veri Çekme Hatası:", err);
    }
  };

  // Departman Listesini Çek
  const fetchDepartments = async () => {
    try {
      const res = await fetch("http://localhost:9090/api/v1/employees/departments", {
        method: "GET",
        headers: getAuthHeaders()
      });

      if (handleUnauthorized(res)) return;

      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) setDepartments(data);
      }
    } catch (err) {
      console.log("Departman API isteği atılamadı, statik liste kullanılıyor.");
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchEmployees();
    }
  }, [sortBy, sortDirection, isLoggedIn]);

  useEffect(() => {
    if (isLoggedIn) {
      fetchDepartments();
    }
  }, [isLoggedIn]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterDepartment, filterPosition, filterStatus]);

  const handleFilterDepartmentChange = (e) => {
    const selectedDept = e.target.value;
    setFilterDepartment(selectedDept);
    setFilterPosition("");

    if (selectedDept) {
      const foundDept = departments.find((d) => d.name === selectedDept);
      setFilterAvailablePositions(foundDept ? foundDept.positions || [] : []);
    } else {
      setFilterAvailablePositions([]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    if (name === "department") {
      const selectedDeptObj = departments.find((d) => d.name === value);
      setAvailablePositions(selectedDeptObj ? selectedDeptObj.positions || [] : []);
      setFormData((prev) => ({
        ...prev,
        department: value,
        position: ""
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleOpenNewModal = () => {
    setEditingId(null);
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      department: "",
      position: "",
      hireDate: "",
      salaryType: "NET",
      salary: "",
      status: "Aktif",
      iban: ""
    });
    setAvailablePositions([]);
    setIsFormModalOpen(true);
  };

  const handleDetail = (personel) => {
    setSelectedPersonel(personel);
    setIsDetailModalOpen(true);
  };

  const handleEdit = (personel) => {
    setEditingId(personel.id);

    const currentDept = personel.department || "";
    const currentPos = personel.position || "";

    if (currentDept) {
      const foundDept = departments.find((d) => d.name === currentDept);
      setAvailablePositions(foundDept ? foundDept.positions || [] : []);
    } else {
      setAvailablePositions([]);
    }

    setFormData({
      firstName: personel.firstName || "",
      lastName: personel.lastName || "",
      email: personel.email || "",
      department: currentDept,
      position: currentPos,
      hireDate: personel.hireDate ? personel.hireDate.split("T")[0] : "",
      salaryType: personel.salaryType === "BRUT" || personel.salaryType === "Brüt" ? "BRUT" : "NET",
      salary: personel.salary !== undefined && personel.salary !== null ? String(personel.salary) : "",
      status: personel.status === "Pasif" || personel.status === "PASSIVE" || personel.status === "INACTIVE" ? "Pasif" : "Aktif",
      iban: personel.iban || ""
    });

    setIsFormModalOpen(true);
  };

  const handleDelete = async (id, adSoyad) => {
    if (window.confirm(`${adSoyad} isimli personeli silmek istediğinizden emin misiniz?`)) {
      try {
        const res = await fetch(`http://localhost:9090/api/v1/employees/${id}`, {
          method: "DELETE",
          headers: getAuthHeaders()
        });

        if (handleUnauthorized(res)) return;

        if (res.ok) {
          alert("🎉 Personel başarıyla silindi!");
          fetchEmployees();
        } else {
          alert("❌ Silme işlemi başarısız.");
        }
      } catch (err) {
        console.error("API Silme Hatası:", err);
        alert("❌ Sunucuya bağlanılamadı.");
      }
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isEditMode = editingId !== null;
    const url = isEditMode
      ? `http://localhost:9090/api/v1/employees/${editingId}`
      : "http://localhost:9090/api/v1/employees";
    const method = isEditMode ? "PUT" : "POST";

    let formattedDate = null;
    if (formData.hireDate) {
      if (formData.hireDate.includes(".")) {
        const parts = formData.hireDate.split(".");
        if (parts.length === 3) {
          formattedDate = `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
        }
      } else {
        formattedDate = formData.hireDate;
      }
    }

    const payload = {
      firstName: formData.firstName ? formData.firstName.trim() : "",
      lastName: formData.lastName ? formData.lastName.trim() : "",
      email: formData.email ? formData.email.trim() : "",
      department: formData.department,
      position: formData.position,
      hireDate: formattedDate,
      salaryType: formData.salaryType === "BRUT" || formData.salaryType === "Brüt" ? "BRUT" : "NET",
      salary: formData.salary !== "" ? Number(formData.salary) : 0,
      status: formData.status === "Pasif" || formData.status === "PASSIVE" ? "Pasif" : "Aktif",
      iban: formData.iban ? formData.iban.trim() : ""
    };

    try {
      const res = await fetch(url, {
        method: method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      if (handleUnauthorized(res)) return;

      if (res.ok) {
        alert(isEditMode ? "🎉 Personel güncellendi!" : "🎉 Personel başarıyla eklendi!");
        setIsFormModalOpen(false);
        fetchEmployees();
      } else {
        const errData = await res.json().catch(() => null);
        console.error("Backend Hata Detayı:", errData);
        let detailMsg = "Lütfen form alanlarını ve e-posta adresinizi kontrol ediniz.";
        if (errData && errData.message) {
          detailMsg = errData.message;
        } else if (errData && typeof errData === "object") {
          detailMsg = JSON.stringify(errData);
        }
        alert(`❌ Hata: ${detailMsg}`);
      }
    } catch (err) {
      console.error("API Kaydetme Hatası:", err);
      alert("❌ Sunucuya ulaşılamadı. Veritabanının çalıştığından emin olun.");
    }
  };

  // Filtreleme mantığı
  const filteredPersoneller = personeller.filter((p) => {
    const fullName = `${p.firstName || ""} ${p.lastName || ""}`.toLocaleLowerCase('tr-TR');
    const email = (p.email || "").toLocaleLowerCase('tr-TR');
    const search = searchTerm.toLocaleLowerCase('tr-TR').trim();

    const matchesSearch = fullName.includes(search) || email.includes(search);
    const matchesDept = filterDepartment === "" || p.department === filterDepartment;
    const matchesPos = filterPosition === "" || p.position === filterPosition;
    const matchesStatus =
      filterStatus === "" ||
      (filterStatus === "Aktif" && (p.status === "Aktif" || p.status === "ACTIVE")) ||
      (filterStatus === "Pasif" && (p.status === "Pasif" || p.status === "PASSIVE" || p.status === "INACTIVE"));

    return matchesSearch && matchesDept && matchesPos && matchesStatus;
  });

  // Sayfalama
  const totalPages = Math.ceil(filteredPersoneller.length / pageSize) || 1;
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedPersoneller = filteredPersoneller.slice(startIndex, startIndex + pageSize);

  const handleSortHeader = (field) => {
    if (sortBy === field) {
      setSortDirection((prev) => (prev === "ASC" ? "DESC" : "ASC"));
    } else {
      setSortBy(field);
      setSortDirection("ASC");
    }
  };

  const allPositions = departments.flatMap((d) => d.positions || []);

  // Giriş Yapılmamışsa Auth Ekranlarını Göster
  if (!isLoggedIn) {
    if (authView === "register") {
      return (
        <RegisterScreen
          onSwitchToLogin={() => setAuthView("login")}
          onSuccessRegister={(msg) => {
            setSuccessInfoMessage(msg);
            setAuthView("login");
          }}
        />
      );
    }
    return (
      <LoginScreen
        onLoginSuccess={(userData) => {
          setUser(userData);
          setIsLoggedIn(true);
        }}
        onSwitchToRegister={() => {
          setSuccessInfoMessage("");
          setAuthView("register");
        }}
        successInfoMessage={successInfoMessage}
      />
    );
  }

  // Kullanıcının rolünü al
  const currentUserRole = user?.role || localStorage.getItem("userRole");

  return (
    <div className="app-container">
      {/* HEADER BARI */}
      <div className="app-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1 className="app-title">👥 Personel Yönetim Sistemi</h1>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          {user && (
            <span style={{ fontSize: "0.9rem", color: "#475569", fontWeight: "500" }}>
              👤 {user.email || user.firstName || "Kullanıcı"}
            </span>
          )}

          {/* SADECE ROLE_ADMIN OLAN KULLANICILARDA GÖRÜNÜR */}
          {currentUserRole === "ROLE_ADMIN" && (
            <button 
              className="btn btn-primary btn-sm" 
              onClick={() => setIsAdminView(!isAdminView)}
              style={{ backgroundColor: "#4f46e5", border: "none" }}
            >
              {isAdminView ? "📋 Personel Paneli" : "👑 Admin Paneli"}
            </button>
          )}

          <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
            🚪 Çıkış Yap
          </button>
        </div>
      </div>

      {/* ADMIN PANELI VEYA KORUMALI EKRAN */}
      {isAdminView ? (
        currentUserRole === "ROLE_ADMIN" ? (
          <div className="card" style={{ padding: "24px" }}>
            <h2 className="card-title" style={{ color: "#4f46e5" }}>👑 Admin Yönetim Paneli</h2>
            <p style={{ color: "#64748b" }}>
              Bu alan yalnızca <strong>ROLE_ADMIN</strong> yetkisine sahip sistem yöneticileri tarafından görüntülenebilir.
            </p>

            <div style={{
              backgroundColor: "#f8fafc",
              padding: "16px",
              borderRadius: "8px",
              border: "1px solid #e2e8f0",
              margin: "20px 0"
            }}>
              <h4>Sistem Yetki İstatistikleri</h4>
              <ul>
                <li><strong>Mevcut Rolünüz:</strong> {currentUserRole}</li>
                <li><strong>Backend Koruma Durumu:</strong> Aktif (`/api/v1/admin/**` korumalı)</li>
              </ul>
            </div>

            <button className="btn btn-secondary" onClick={() => setIsAdminView(false)}>
              ← Personel Listesine Dön
            </button>
          </div>
        ) : (
          /* YETKİSİZ ERİŞİM ENGELİ (USER ROLÜ İLE YETKİSİZ GEÇİŞ DENEMESİ) */
          <div className="card" style={{ padding: "30px", textAlign: "center" }}>
            <h2 style={{ color: "#dc2626" }}>⛔ 403 - Yetkisiz Erişim!</h2>
            <p style={{ color: "#64748b" }}>
              Bu sayfayı görüntülemek için <strong>ADMIN</strong> yetkisine sahip olmalısınız.
            </p>
            <button className="btn btn-primary" onClick={() => setIsAdminView(false)}>
              Personel Paneline Dön
            </button>
          </div>
        )
      ) : (
        /* PERSONEL LİSTELEME VE YÖNETİM PANELSİ */
        <div className="card">
          <div className="card-header-flex">
            <h2 className="card-title">Personel Listeleme Paneli</h2>
            <button className="btn btn-primary" onClick={handleOpenNewModal}>
              + Yeni Personel Ekle
            </button>
          </div>

          {/* 🔍 ARAMA, FİLTRELEME VE SIRALAMA BARI */}
          <div
            style={{
              display: "flex",
              gap: "10px",
              marginBottom: "16px",
              flexWrap: "wrap",
              background: "#f8fafc",
              padding: "12px",
              borderRadius: "8px",
              border: "1px solid #e2e8f0"
            }}
          >
            <input
              type="text"
              placeholder="🔍 İsim veya e-posta ile ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="form-control"
              style={{ flex: "2", minWidth: "180px" }}
            />

            <select
              value={filterDepartment}
              onChange={handleFilterDepartmentChange}
              className="form-control"
              style={{ flex: "1", minWidth: "140px" }}
            >
              <option value="">Departmanlar</option>
              {departments.map((dept, idx) => (
                <option key={idx} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>

            <select
              value={filterPosition}
              onChange={(e) => setFilterPosition(e.target.value)}
              className="form-control"
              style={{ flex: "1", minWidth: "140px" }}
            >
              <option value="">Pozisyonlar</option>
              {(filterDepartment ? filterAvailablePositions : allPositions).map((pos, idx) => (
                <option key={idx} value={pos}>
                  {pos}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="form-control"
              style={{ flex: "1", minWidth: "120px" }}
            >
              <option value=""> Durum Bilgisi</option>
              <option value="Aktif">Aktif</option>
              <option value="Pasif">Pasif</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="form-control"
              style={{ flex: "1", minWidth: "140px", backgroundColor: "#f1f5f9", fontWeight: "500" }}
            >
              <option value="id">Sırala: Varsayılan (ID)</option>
              <option value="firstName">Sırala: Ad</option>
              <option value="lastName">Sırala: Soyad</option>
              <option value="department">Sırala: Departman</option>
              <option value="position">Sırala: Pozisyon</option>
              <option value="hireDate">Sırala: İşe Giriş Tarihi</option>
              <option value="status">Sırala: Durum</option>
            </select>

            <select
              value={sortDirection}
              onChange={(e) => setSortDirection(e.target.value)}
              className="form-control"
              style={{ flex: "1", minWidth: "110px", backgroundColor: "#f1f5f9", fontWeight: "500" }}
            >
              <option value="ASC">Artan (A-Z / Eski-Yeni)</option>
              <option value="DESC">Azalan (Z-A / Yeni-Eski)</option>
            </select>

            {(searchTerm || filterDepartment || filterPosition || filterStatus || sortBy !== "id" || sortDirection !== "ASC") && (
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setSearchTerm("");
                  setFilterDepartment("");
                  setFilterPosition("");
                  setFilterAvailablePositions([]);
                  setFilterStatus("");
                  setSortBy("id");
                  setSortDirection("ASC");
                }}
                style={{ fontSize: "0.82rem" }}
              >
                Filtreleri Temizle
              </button>
            )}
          </div>

          {/* TABLO */}
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th onClick={() => handleSortHeader("id")} style={{ cursor: "pointer" }}>
                    ID {sortBy === "id" ? (sortDirection === "ASC" ? "▲" : "▼") : ""}
                  </th>
                  <th onClick={() => handleSortHeader("firstName")} style={{ cursor: "pointer" }}>
                    Adı Soyadı {sortBy === "firstName" ? (sortDirection === "ASC" ? "▲" : "▼") : ""}
                  </th>
                  <th>E-Posta</th>
                  <th onClick={() => handleSortHeader("department")} style={{ cursor: "pointer" }}>
                    Departman {sortBy === "department" ? (sortDirection === "ASC" ? "▲" : "▼") : ""}
                  </th>
                  <th onClick={() => handleSortHeader("position")} style={{ cursor: "pointer" }}>
                    Pozisyon {sortBy === "position" ? (sortDirection === "ASC" ? "▲" : "▼") : ""}
                  </th>
                  <th onClick={() => handleSortHeader("status")} style={{ cursor: "pointer" }}>
                    Durum {sortBy === "status" ? (sortDirection === "ASC" ? "▲" : "▼") : ""}
                  </th>
                  <th>İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {paginatedPersoneller.length > 0 ? (
                  paginatedPersoneller.map((p) => (
                    <tr key={p.id}>
                      <td>#{p.id}</td>
                      <td style={{ fontWeight: 600 }}>
                        {p.firstName} {p.lastName}
                      </td>
                      <td>{p.email || "-"}</td>
                      <td>{p.department}</td>
                      <td>{p.position}</td>
                      <td>
                        <span
                          className={`badge ${
                            p.status === "Aktif" || p.status === "ACTIVE" ? "badge-success" : "badge-danger"
                          }`}
                        >
                          {p.status === "Aktif" || p.status === "ACTIVE" ? "✓ Aktif" : "✕ Pasif"}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button className="btn btn-info btn-sm" onClick={() => handleDetail(p)}>
                            👁 Detay
                          </button>
                          <button className="btn btn-warning btn-sm" onClick={() => handleEdit(p)}>
                            ✏️ Düzenle
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(p.id, `${p.firstName} ${p.lastName}`)}
                          >
                            🗑️ Sil
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: "center", color: "#64748b", padding: "20px" }}>
                      Arama kriterlerine uygun personel bulunamadı.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* 📄 SAYFALAMA KONTROL BARI */}
          {filteredPersoneller.length > 0 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "16px",
                paddingTop: "12px",
                borderTop: "1px solid #e2e8f0"
              }}
            >
              <div style={{ color: "#64748b", fontSize: "0.88rem" }}>
                Toplam <strong>{filteredPersoneller.length}</strong> kayıttan 
                <strong> {startIndex + 1} - {Math.min(startIndex + pageSize, filteredPersoneller.length)}</strong> arası gösteriliyor.
              </div>

              <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  style={{ opacity: currentPage === 1 ? 0.5 : 1, cursor: currentPage === 1 ? "not-allowed" : "pointer" }}
                >
                  ◀ Önceki
                </button>

                <span style={{ fontSize: "0.88rem", fontWeight: "600", color: "#334155", padding: "0 8px" }}>
                  Sayfa {currentPage} / {totalPages}
                </span>

                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  style={{ opacity: currentPage === totalPages ? 0.5 : 1, cursor: currentPage === totalPages ? "not-allowed" : "pointer" }}
                >
                  Sonraki ▶
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FORM MODAL */}
      {isFormModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">
                {editingId ? "✏️ Personel Bilgilerini Düzenle" : "+ Yeni Personel Ekle"}
              </h3>
              <button className="close-btn" onClick={() => setIsFormModalOpen(false)}>
                ✕
              </button>
            </div>

            <form className="form-grid" onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Adı *</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="form-group">
                <label>Soyadı *</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="form-group-full">
                <label>E-Posta *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label>Departman *</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  className="form-control"
                  required
                >
                  <option value="">Departman Seçiniz</option>
                  {departments.map((dept, idx) => (
                    <option key={idx} value={dept.name}>
                      {dept.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Pozisyon *</label>
                <select
                  name="position"
                  value={formData.position}
                  onChange={handleInputChange}
                  className="form-control"
                  disabled={!formData.department}
                  required
                >
                  <option value="">
                    {formData.department ? "Pozisyon Seçiniz" : "Önce Departman Seçiniz"}
                  </option>
                  {availablePositions.map((pos, idx) => (
                    <option key={idx} value={pos}>
                      {pos}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Giriş Tarihi</label>
                <input
                  type="date"
                  name="hireDate"
                  value={formData.hireDate}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>
              <div className="form-group">
                <label>Maaş Tipi</label>
                <select
                  name="salaryType"
                  value={formData.salaryType}
                  onChange={handleInputChange}
                  className="form-control"
                >
                  <option value="NET">Net</option>
                  <option value="BRUT">Brüt</option>
                </select>
              </div>
              <div className="form-group">
                <label>Maaş *</label>
                <input
                  type="number"
                  name="salary"
                  value={formData.salary}
                  onChange={handleInputChange}
                  className="form-control"
                  required
                />
              </div>
              <div className="form-group">
                <label>Durum *</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="form-control"
                >
                  <option value="Aktif">Aktif</option>
                  <option value="Pasif">Pasif</option>
                </select>
              </div>
              <div className="form-group-full">
                <label>IBAN Numarası</label>
                <input
                  type="text"
                  name="iban"
                  value={formData.iban}
                  onChange={handleInputChange}
                  className="form-control"
                />
              </div>

              <div
                className="form-group-full"
                style={{ marginTop: "14px", display: "flex", gap: "8px", justifyContent: "flex-end" }}
              >
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsFormModalOpen(false)}
                >
                  İptal
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? "Güncelle" : "Personeli Kaydet"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DETAY MODAL */}
      {isDetailModalOpen && selectedPersonel && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3 className="modal-title">👁 Personel Detayı (#{selectedPersonel.id})</h3>
              <button className="close-btn" onClick={() => setIsDetailModalOpen(false)}>
                ✕
              </button>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "0.88rem" }}>
              <p><strong>Ad Soyad:</strong> {selectedPersonel.firstName} {selectedPersonel.lastName}</p>
              <p><strong>E-Posta:</strong> {selectedPersonel.email || "-"}</p>
              <p><strong>Departman:</strong> {selectedPersonel.department}</p>
              <p><strong>Pozisyon:</strong> {selectedPersonel.position}</p>
              <p><strong>Giriş Tarihi:</strong> {selectedPersonel.hireDate || "-"}</p>
              <p><strong>Maaş Tipi:</strong> {selectedPersonel.salaryType}</p>
              <p><strong>Maaş:</strong> {selectedPersonel.salary} TL</p>
              <p><strong>Durum:</strong> {selectedPersonel.status}</p>
              <p><strong>IBAN:</strong> {selectedPersonel.iban || "-"}</p>
            </div>

            <div style={{ marginTop: "18px", textAlign: "right" }}>
              <button className="btn btn-secondary" onClick={() => setIsDetailModalOpen(false)}>
                Kapat
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}