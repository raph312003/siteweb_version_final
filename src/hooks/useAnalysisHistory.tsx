import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";

export interface AnalysisRecord {
  id: string;
  image_url: string;
  result_type: "basic" | "advanced";
  diagnosis: string;
  confidence: number;
  pathology: string | null;
  created_at: string;
}

// Generate or get session ID for non-logged users
const getSessionId = (): string => {
  let sessionId = sessionStorage.getItem("analysis_session_id");
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    sessionStorage.setItem("analysis_session_id", sessionId);
  }
  return sessionId;
};

export const useAnalysisHistory = () => {
  const { user, profile } = useAuth();
  const [history, setHistory] = useState<AnalysisRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [analysisCount, setAnalysisCount] = useState(0);

  const isPremium = profile?.is_premium ?? false;
  const maxFreeAnalyses = 3;
  const canAnalyze = isPremium || analysisCount < maxFreeAnalyses;
  const remainingAnalyses = isPremium ? Infinity : Math.max(0, maxFreeAnalyses - analysisCount);

  // Fetch history on mount and when user changes
  useEffect(() => {
    fetchHistory();
  }, [user]);

  const fetchHistory = async () => {
    setLoading(true);
    
    try {
      let query = supabase
        .from("analysis_history")
        .select("*")
        .order("created_at", { ascending: false });

      if (user) {
        query = query.eq("user_id", user.id);
      } else {
        const sessionId = getSessionId();
        query = query.eq("session_id", sessionId).is("user_id", null);
      }

      const { data, error } = await query;

      if (error) {
        console.error("Error fetching history:", error);
        return;
      }

      const records: AnalysisRecord[] = (data || []).map((item) => ({
        id: item.id,
        image_url: item.image_url,
        result_type: item.result_type as "basic" | "advanced",
        diagnosis: item.diagnosis,
        confidence: Number(item.confidence),
        pathology: item.pathology,
        created_at: item.created_at,
      }));

      setHistory(records);
      setAnalysisCount(records.length);
    } catch (err) {
      console.error("Error in fetchHistory:", err);
    } finally {
      setLoading(false);
    }
  };

  const addToHistory = async (
    imageUrl: string,
    resultType: "basic" | "advanced",
    diagnosis: string,
    confidence: number,
    pathology?: string
  ) => {
    try {
      const record: {
        image_url: string;
        result_type: string;
        diagnosis: string;
        confidence: number;
        pathology?: string;
        user_id?: string;
        session_id?: string;
      } = {
        image_url: imageUrl,
        result_type: resultType,
        diagnosis,
        confidence,
        pathology: pathology || null,
      };

      if (user) {
        record.user_id = user.id;
      } else {
        record.session_id = getSessionId();
      }

      const { data, error } = await supabase
        .from("analysis_history")
        .insert(record)
        .select()
        .single();

      if (error) {
        console.error("Error adding to history:", error);
        return;
      }

      const newRecord: AnalysisRecord = {
        id: data.id,
        image_url: data.image_url,
        result_type: data.result_type as "basic" | "advanced",
        diagnosis: data.diagnosis,
        confidence: Number(data.confidence),
        pathology: data.pathology,
        created_at: data.created_at,
      };

      setHistory((prev) => [newRecord, ...prev]);
      setAnalysisCount((prev) => prev + 1);
    } catch (err) {
      console.error("Error in addToHistory:", err);
    }
  };

  const clearHistory = async () => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from("analysis_history")
        .delete()
        .eq("user_id", user.id);

      if (error) {
        console.error("Error clearing history:", error);
        return;
      }

      setHistory([]);
      setAnalysisCount(0);
    } catch (err) {
      console.error("Error in clearHistory:", err);
    }
  };

  return {
    history,
    loading,
    isPremium,
    canAnalyze,
    remainingAnalyses,
    analysisCount,
    addToHistory,
    clearHistory,
    refetch: fetchHistory,
  };
};
