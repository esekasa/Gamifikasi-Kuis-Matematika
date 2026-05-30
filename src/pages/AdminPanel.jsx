import React from 'react';
import { useAdminData } from '../hooks/useAdminData';
import UploadMateri from '../components/Admin/UploadMateri';
import CreateSoal from '../components/Admin/CreateSoal';
import AdminTable from '../components/Admin/AdminTable';
import './styles/css/AdminPanel.css';

export default function AdminPanel() {
  const {
    materiList,
    soalList,
    editMateri,
    setEditMateri,
    editSoal,
    setEditSoal,
    materiSort,
    soalSort,
    fetchMateri,
    fetchSoal,
    handleDeleteMateri,
    handleDeleteSoal,
    toggleSort,
    sortedMateri,
    sortedSoal
  } = useAdminData();

  return (
    <div className="ap-root">
      <div className="ap-header">
        <h1 className="ap-title">Panel Admin</h1>
        <p className="ap-subtitle">Kelola materi pelajaran dan asesmen matematika.</p>
      </div>

      <div className="ap-grid">
        <UploadMateri
          editItem={editMateri}
          onSuccess={() => {
            setEditMateri(null);
            fetchMateri();
          }}
          onCancel={() => setEditMateri(null)}
        />
        <CreateSoal
          editItem={editSoal}
          onSuccess={() => {
            setEditSoal(null);
            fetchSoal();
          }}
          onCancel={() => setEditSoal(null)}
        />
      </div>

      <AdminTable
        sortedMateri={sortedMateri}
        sortedSoal={sortedSoal}
        editMateri={editMateri}
        editSoal={editSoal}
        materiSort={materiSort}
        soalSort={soalSort}
        onEditMateri={setEditMateri}
        onDeleteMateri={handleDeleteMateri}
        onEditSoal={setEditSoal}
        onDeleteSoal={handleDeleteSoal}
        onToggleSort={toggleSort}
      />
    </div>
  );
}
