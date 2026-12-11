import { Icon } from "@iconify-icon/react";
import { invoke } from "@tauri-apps/api/core";
import { openUrl } from "@tauri-apps/plugin-opener";
import { useContext } from "preact/hooks";
import { startDownload } from "../App";
import { AppContext } from "../context";
import "../css/App.css";
import { BooleanUseState, FileInput, NumberInput, TextInput } from "./FormInput";

export function DownloaderForm() {
	const context = useContext(AppContext);
	
	return (
		<>
			<form class="mb-1">
				<div class="flex flex-col gap-0.5 mb-8">
					<TextInput id="username" label="Username" valueState={context.username} placeholder="Leave empty for anonymous download" disabled={context.downloading![0]} />
					<TextInput id="password" label="Password" valueState={context.password} placeholder="Leave empty for anonymous download" disabled={context.downloading![0]} password={true} />					
					<div class="h-5" />
					<NumberInput id="appId" label="App ID" valueState={context.appId} required={true} disabled={context.downloading![0]} />
					<NumberInput id="depotId" label="Depot ID" valueState={context.depotId} required={true} disabled={context.downloading![0]} />
					<NumberInput id="manifestId" label="Manifest ID" valueState={context.manifestId} required={true} disabled={context.downloading![0]} />
					<TextInput id="branch" label="Branch (optional)" valueState={context.branch} placeholder="Leave empty to use default branch (Public)" disabled={context.downloading![0]} />
					<div class="h-1" />
					<FileInput required={true} pathState={context.outputLocation!} disabled={context.downloading![0]} label="Output directory" />
				</div>
				<DownloadButton disabled={context.downloading![0]} downloadingState={context.downloading!} />
			</form>
			<div class="flex gap-1 justify-between">
				<InternetButton icon={"ic:sharp-discord"} title="Discord" href="https://discord.com/invite/3qCt4DT5qe" />
				<InternetButton icon={"simple-icons:steamdb"} title="SteamDB" href="https://steamdb.info/instantsearch" />
				<InternetButton icon={"mdi:youtube"} title="Tutorials" href="https://youtube.com/playlist?list=PLRAjc5plLScj967hnsYX-I3Vjw9C1v7Ca"/>
				<InternetButton icon={"bx:donate-heart"} title="Donate" href="https://paypal.me/onderkin"/>
			</div>
		</>
	);
}


function DownloadButton(
	{disabled, downloadingState}: {disabled?: boolean, downloadingState: BooleanUseState}
) {
	const [downloading, setDownloading] = downloadingState;
	const context = useContext(AppContext);
	const onClick = (e: MouseEvent) => {
		if (downloading) {
			console.warn("Already downloading!");
			return;
		}
		const form: HTMLFormElement = (e.target as HTMLButtonElement).closest("form")!;
    
		e.preventDefault(); // Block refreshing the page
    
		form.reportValidity(); // Display native form validation
    
		if (!form.checkValidity()) {
			console.warn("Form invalid!");
			return;
		}
		setDownloading(true);
		startDownload({
			username: context.username![0],
			password: context.password![0],
			appId: context.appId![0]!,
			depotId: context.depotId![0]!,
			manifestId: context.manifestId![0]!,
			branch: context.branch![0],
			outputLocation: context.outputLocation![0],
			outputDirectoryName: context.appSettings![0].outputDirectoryMode == "Custom" ? context.appSettings![0].outputDirectoryName : undefined,
			noMobileAuth: context.appSettings![0].noMobileAuth,
		}).catch((e) => {
			// Without this the button would stay stuck on "Downloading..." forever.
			console.error(e);
			setDownloading(false);
			alert(`Unable to start download with error: \n${String(e)}`);
		});
	};

	const onCancel = () => {
		invoke("cancel_download").catch((e) => {
			console.error(e);
			alert(`Cannot stop downloading with error: \n${String(e)}`);
		});
	};
  
	return (
		<div class="flex transition-transform active:scale-102">
			{downloading
				? <button onClick={onCancel} type="button" class="inline-flex justify-between items-center py-1 w-full text-2xl font-bold text-white bg-red-600 rounded-l-md border-2 border-black hover:bg-red-700 active:bg-red-800">
					<div class="flex absolute ml-2">
						<Icon icon="line-md:downloading-loop" width="35" height="35" />
					</div>
					<span class="w-full">Downloading...</span>
				</button>
				: <button onClick={onClick} type="submit" class="inline-flex justify-between items-center py-1 w-full text-2xl font-bold text-white bg-green-600 rounded-l-md border-2 border-black hover:bg-green-700 active:bg-green-800">
					<div class="flex absolute ml-2">
						<Icon icon="material-symbols:downloading-rounded" width="35" height="35" />
					</div>
					<span class="w-full">Download</span>
				</button>
			}
			<button disabled={disabled} onClick={() => context.showSettings![1](s => !s)} type="button" class="inline-flex justify-center items-center py-1 text-2xl font-bold text-center text-white bg-green-600 rounded-r-md border-2 border-l-0 border-black hover:bg-green-700 active:bg-green-800 disabled:cursor-not-allowed group w-15 ring-l-gray-800 disabled:bg-gray-700">
				<Icon icon="heroicons:cog" width="30" height="30" class={`animate-spin [animation-play-state:paused] ${!disabled && "group-hover:[animation-play-state:running]"}`}/>
			</button>
		</div>
	);
}

function InternetButton(
	{title, icon, href, disabled}: {title: string, icon: string, href?: string, disabled?: boolean}
) {
	const onClick = () => {
		if (href) openUrl(href).catch((e) => console.error(e));
	};
  
	return (
		<button disabled={disabled} onClick={onClick} type="button" class="inline-flex gap-0.5 justify-center items-center py-0.5 px-1 font-medium text-white rounded-md border border-gray-600 transition-transform disabled:pointer-events-none grow bg-blue-900/90 text-md hover:bg-blue-900/65 active:bg-blue-900/40 active:scale-103 disabled:bg-red-500/70">
			<Icon icon={icon} height="20"/>{title}
		</button>
	);
}