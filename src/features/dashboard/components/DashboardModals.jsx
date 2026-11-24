import KeyModal from "./KeyModal";
import UserModal from "./UserModal";
import LaunchModal from "./LaunchModal";

export default function DashboardModals({
  showKeyModal,
  setShowKeyModal,
  editingKeyOldCode,
  newKeyForm,
  setNewKeyForm,
  handleSaveKey,
  showUserModal,
  setShowUserModal,
  editingUserId,
  userForm,
  setUserForm,
  handleSaveUser,
  showLaunchModal,
  setShowLaunchModal,
  launchConfig,
  setLaunchConfig,
  groups,
  confirmLaunch,
}) {
  return (
    <>
      <KeyModal
        showKeyModal={showKeyModal}
        setShowKeyModal={setShowKeyModal}
        editingKeyOldCode={editingKeyOldCode}
        newKeyForm={newKeyForm}
        setNewKeyForm={setNewKeyForm}
        handleSaveKey={handleSaveKey}
      />
      <UserModal
        showUserModal={showUserModal}
        setShowUserModal={setShowUserModal}
        editingUserId={editingUserId}
        userForm={userForm}
        setUserForm={setUserForm}
        handleSaveUser={handleSaveUser}
      />
      <LaunchModal
        showLaunchModal={showLaunchModal}
        setShowLaunchModal={setShowLaunchModal}
        launchConfig={launchConfig}
        setLaunchConfig={setLaunchConfig}
        groups={groups}
        confirmLaunch={confirmLaunch}
      />
    </>
  );
}
