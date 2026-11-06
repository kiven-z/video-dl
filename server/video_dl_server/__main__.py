import uvicorn

from video_dl_server.app import create_app
from video_dl_server.config import load_config


def main() -> None:
    config = load_config()
    uvicorn.run(create_app(), host=config.host, port=config.port)


if __name__ == "__main__":
    main()
