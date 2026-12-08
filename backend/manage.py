import os
import sys
from pathlib import Path
from django.core.management import execute_from_command_line
from django.utils.autoreload import autoreload_started


def watch_local_env(sender, **kwargs):
    sender.watch_dir(Path(__file__).resolve().parent, ".env")

if __name__ == "__main__":
    os.environ.setdefault("DJANGO_SETTINGS_MODULE", "core.settings")
    autoreload_started.connect(watch_local_env)
    execute_from_command_line(sys.argv)
