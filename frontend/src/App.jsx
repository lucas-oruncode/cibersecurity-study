import { useEffect, useMemo, useState } from "react";
import {
  createSubtopic,
  createTopic,
  deleteTopic,
  fetchTopics,
  login,
  logout,
  updateTopic,
} from "./api";
import AuthPanel from "./components/AuthPanel";
import HeaderBar from "./components/HeaderBar";
import HomePage from "./components/HomePage";
import SidebarTree from "./components/SidebarTree";
import TopNavTabs from "./components/TopNavTabs";
import TopicForm from "./components/TopicForm";
import TopicPage from "./components/TopicPage";
import ConfirmDeleteModal from "./components/ConfirmDeleteModal";

function flattenTopics(topics) {
  const result = [];
  function walk(nodeList) {
    nodeList.forEach((item) => {
      result.push(item);
      if (item.children?.length) {
        walk(item.children);
      }
    });
  }
  walk(topics);
  return result;
}

export default function App() {
  const [topics, setTopics] = useState([]);
  const [activeTopicId, setActiveTopicId] = useState(null);
  const [openTabs, setOpenTabs] = useState([]);
  const [view, setView] = useState("home");
  const [formMode, setFormMode] = useState(null);
  const [username, setUsername] = useState(localStorage.getItem("cyberstudy_username"));
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const isLoggedIn = Boolean(username);
  const flatTopics = useMemo(() => flattenTopics(topics), [topics]);
  const activeTopic = flatTopics.find((t) => t.id === activeTopicId) || null;
  const titleToIdMap = useMemo(() => {
    const map = new Map();
    flatTopics.forEach((item) => {
      map.set(item.title.trim().toLowerCase(), item.id);
    });
    return map;
  }, [flatTopics]);
  const topicSuggestions = useMemo(
    () =>
      flatTopics.map((item) => {
        const parent = flatTopics.find((candidate) => candidate.id === item.parent_id);
        return {
          id: item.id,
          title: item.title,
          parentTitle: parent?.title || null,
          kind: item.parent_id ? "Subtopico" : "Topico",
        };
      }),
    [flatTopics]
  );

  async function loadTopics() {
    const data = await fetchTopics();
    setTopics(data);
  }

  useEffect(() => {
    loadTopics().catch(() => null);
  }, []);

  function selectTopic(topic) {
    setView("topic");
    setActiveTopicId(topic.id);
    setOpenTabs((prev) => (prev.some((item) => item.id === topic.id) ? prev : [...prev, { id: topic.id, title: topic.title }]));
  }

  function selectTopicById(id) {
    const topic = flatTopics.find((item) => item.id === id);
    if (topic) {
      selectTopic(topic);
    }
  }

  function openLinkedTopicInTab(id) {
    setFormMode(null);
    selectTopicById(id);
  }

  function closeTab(id) {
    setOpenTabs((prevTabs) => {
      const remaining = prevTabs.filter((tab) => tab.id !== id);
      if (activeTopicId === id) {
        if (!remaining.length) {
          setActiveTopicId(null);
          setView("home");
        } else {
          const next = remaining[remaining.length - 1];
          setActiveTopicId(next.id);
          setView("topic");
        }
      }
      return remaining;
    });
  }

  async function handleLogin(user, password) {
    const data = await login(user, password);
    setUsername(data.username);
  }

  async function handleLogout() {
    await logout();
    setUsername(null);
  }

  async function handleCreateTopic(form) {
    await createTopic(form);
    setFormMode(null);
    await loadTopics();
  }

  async function handleCreateSubtopic(form) {
    await createSubtopic(activeTopicId, form);
    setFormMode(null);
    await loadTopics();
  }

  async function handleEditTopic(form) {
    await updateTopic(activeTopicId, form);
    setFormMode(null);
    await loadTopics();
  }

  function askDeleteTopic() {
    if (!activeTopicId) {
      return;
    }
    setDeleteModalOpen(true);
  }

  async function confirmDeleteTopic() {
    if (!activeTopicId) {
      return;
    }
    setDeleteLoading(true);
    try {
      await deleteTopic(activeTopicId);
      setOpenTabs((prev) => prev.filter((tab) => tab.id !== activeTopicId));
      setActiveTopicId(null);
      setView("home");
      setFormMode(null);
      setDeleteModalOpen(false);
      await loadTopics();
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div className="min-h-screen">
      <HeaderBar />
      <TopNavTabs
        tabs={openTabs}
        activeId={view === "topic" ? activeTopicId : null}
        onNavigateHome={() => {
          setView("home");
          setFormMode(null);
        }}
        onSelect={selectTopicById}
        onCloseTab={closeTab}
      />

      <main className="mx-auto grid max-w-7xxl grid-cols-1 gap-4 px-8 pb-6 pt-40 md:grid-cols-[280px_1fr]">
        <div className="space-y-4">
          <AuthPanel username={username} onLogin={handleLogin} onLogout={handleLogout} />
          <SidebarTree topics={topics} activeId={activeTopicId} onSelect={selectTopic} />
        </div>

        <div className="space-y-4">
          {view === "home" ? (
            <HomePage isLoggedIn={isLoggedIn} onStartCreate={() => setFormMode("create-topic")} />
          ) : (
            <TopicPage
              topic={activeTopic}
              isLoggedIn={isLoggedIn}
              onEdit={() => setFormMode("edit-topic")}
              onAddSubtopic={() => setFormMode("create-subtopic")}
              onDelete={askDeleteTopic}
              onOpenLinkedTopic={openLinkedTopicInTab}
              titleToIdMap={titleToIdMap}
            />
          )}

          {formMode === "create-topic" ? (
            <TopicForm
              label="Novo topico"
              disabled={!isLoggedIn}
              onSubmit={handleCreateTopic}
              topicSuggestions={topicSuggestions}
            />
          ) : null}
          {formMode === "create-subtopic" ? (
            <TopicForm
              label="Novo subtopico"
              disabled={!isLoggedIn}
              onSubmit={handleCreateSubtopic}
              topicSuggestions={topicSuggestions}
            />
          ) : null}
          {formMode === "edit-topic" ? (
            <TopicForm
              label="Editar topico"
              disabled={!isLoggedIn}
              onSubmit={handleEditTopic}
              initialData={{ title: activeTopic?.title || "", content: activeTopic?.content || "" }}
              topicSuggestions={topicSuggestions}
            />
          ) : null}
        </div>
      </main>
      <ConfirmDeleteModal
        isOpen={deleteModalOpen}
        title={activeTopic?.title}
        loading={deleteLoading}
        onCancel={() => setDeleteModalOpen(false)}
        onConfirm={confirmDeleteTopic}
      />
    </div>
  );
}
