import type { Metadata } from "next";
import { getPublicWorkerProfile } from "@/lib/worker-profile";
import { ProfileView } from "@/components/profile/ProfileView";
import { ProfileStatusMessage } from "@/components/profile/ProfileStatusMessage";

export const metadata: Metadata = {
  title: "Ficha de emergencia — QR Seguridad",
};

export default async function WorkerProfilePage({
  params,
}: PageProps<"/perfil/[workerId]">) {
  const { workerId } = await params;
  const result = await getPublicWorkerProfile(workerId);

  if (result.status === "not_found") {
    return <ProfileStatusMessage variant="not_found" />;
  }

  if (result.status === "inactive") {
    return <ProfileStatusMessage variant="inactive" />;
  }

  return <ProfileView profile={result.profile} />;
}
