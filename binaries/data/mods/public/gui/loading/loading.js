var g_LoadingPage;

async function init(data)
{
	g_LoadingPage = {
		"initData": data,
		"progressBar": new ProgressBar(),
		"quoteDisplay": new QuoteDisplay(),
		"tipDisplay": new TipDisplay({ "tipScrolling": false, "isOnLoadingScreen": true }),
		"titleDisplay": new TitleDisplay(data)
	};

	Engine.SetCursor("cursor-wait");

	// reallyStartGame is a reserved name that is executed by the engine when it is ready to start the
	// game (i.e. loading progress has reached 100%).
	await new Promise(resolve => {globalThis.reallyStartGame = resolve; });

	Engine.ResetCursor();
	return { [Engine.openRequest]: {
		"page": "page_session.xml",
		"argument": data
	} };
}
